/* =========================================================
   NOIR AI – APP.JS
   Neue Hauptversion
   Supabase + KI-Chat + Charaktere + Suche + Chats + Gedächtnis
   ========================================================= */

/* ---------- 1. SUPABASE ---------- */

const SUPABASE_URL = "https://ywkurhuuhgvguvfgkvac.supabase.co";

// Deinen bisherigen Publishable Key beibehalten:
const SUPABASE_ANON_KEY = "sb_publishable_pzppr8jGPamtpDvGQ4fxtA_MD14SdLH";

const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;


/* ---------- 2. HILFSFUNKTIONEN ---------- */

const $ = id => document.getElementById(id);

function safeJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function toast(message) {
  const element = $("toast");
  if (!element) {
    console.log(message);
    return;
  }

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    element.classList.remove("show");
  }, 2800);
}

function makeId() {
  return "noir_" + Date.now() + "_" + Math.random().toString(36).slice(2, 9);
}


/* ---------- 3. SPEICHER UND DATEN ---------- */

let currentUser = null;
let activeCharacter = null;
let activeChatId = null;
let activeView = "home";
let isSending = false;
let uploadedImage = "";

let characters = safeJSON("noir_chars", []);
if (!Array.isArray(characters)) characters = [];

let chats = safeJSON("noir_chats", {});
if (!chats || typeof chats !== "object" || Array.isArray(chats)) chats = {};

let chatSessions = safeJSON("noir_chat_sessions", []);
if (!Array.isArray(chatSessions)) chatSessions = [];

let memories = safeJSON("noir_memories", {});
let favorites = safeJSON("noir_favorites", []);
let chatSettings = safeJSON("noir_chat_settings", {});
let storyModes = safeJSON("noir_chat_modes", {});

let globalSettings = safeJSON("noir_settings", {
  creativity: 85,
  responseLength: "normal",
  writingStyle: "Natürlich"
});

function saveAll() {
  saveJSON("noir_chars", characters);
  saveJSON("noir_chats", chats);
  saveJSON("noir_chat_sessions", chatSessions);
  saveJSON("noir_memories", memories);
  saveJSON("noir_favorites", favorites);
  saveJSON("noir_chat_settings", chatSettings);
  saveJSON("noir_chat_modes", storyModes);
  saveJSON("noir_settings", globalSettings);
}


/* ---------- 4. STARTER-CHARAKTERE ---------- */

const defaultCharacters = [
  {
    id: "ghost",
    name: "Simon „Ghost“ Riley",
    category: "Gaming",
    age: "Erwachsen",
    personality: "Verschlossen, diszipliniert, sarkastisch und beschützend. Zeigt Gefühle nur selten.",
    background: "Ein erfahrener Soldat mit einer schwierigen Vergangenheit.",
    greeting: "Du bist spät dran. Ich habe schon auf dich gewartet.",
    image: "",
    owner: "default",
    isDefault: true
  },
  {
    id: "konig",
    name: "König",
    category: "Gaming",
    age: "Erwachsen",
    personality: "Groß, zurückhaltend, aufmerksam und manchmal unsicher. Kann sehr beschützend sein.",
    background: "Ein österreichischer Soldat mit einer bewegten Vergangenheit.",
    greeting: "Oh. Da bist du ja. Ich hatte nicht erwartet, dass du heute noch kommst.",
    image: "",
    owner: "default",
    isDefault: true
  },
  {
    id: "soap",
    name: "Johnny „Soap“ MacTavish",
    category: "Gaming",
    age: "Erwachsen",
    personality: "Frech, humorvoll, selbstbewusst und loyal.",
    background: "Ein Soldat, der auch in schwierigen Situationen seinen Humor nicht verliert.",
    greeting: "Na endlich! Ich dachte schon, du lässt mich hier versauern.",
    image: "",
    owner: "default",
    isDefault: true
  },
  {
    id: "price",
    name: "Captain Price",
    category: "Gaming",
    age: "Erwachsen",
    personality: "Autoritär, erfahren, ruhig und verantwortungsbewusst.",
    background: "Ein erfahrener Kommandant.",
    greeting: "Setz dich. Wir müssen reden.",
    image: "",
    owner: "default",
    isDefault: true
  },
  {
    id: "raven",
    name: "Raven",
    category: "Fantasy",
    age: "Erwachsen",
    personality: "Mysteriös, intelligent, ruhig und geheimnisvoll.",
    background: "Ein Fremder aus einer Welt voller Magie und dunkler Geheimnisse.",
    greeting: "Du solltest vorsichtig sein. Nicht jeder hier ist dein Freund.",
    image: "",
    owner: "default",
    isDefault: true
  },
  {
    id: "mia",
    name: "Mia",
    category: "Alltag",
    age: "Erwachsen",
    personality: "Offen, freundlich, humorvoll und aufmerksam.",
    background: "Eine junge Frau, die gerne neue Menschen kennenlernt.",
    greeting: "Hey! Schön, dass du da bist. Wie war dein Tag?",
    image: "",
    owner: "default",
    isDefault: true
  }
];

function getAllCharacters() {
  return [...defaultCharacters, ...characters];
}

function findCharacter(id) {
  return getAllCharacters().find(character => String(character.id) === String(id));
}
/* ---------- CLOUD-CHARAKTERE LADEN ---------- */

async function loadCloudCharacters() {
  if (!supabaseClient) return;

  try {
    const { data, error } = await supabaseClient
      .from("characters")
      .select("id, owner_id, local_id, name, category, age, personality, background, greeting, image_url, is_public, updated_at")
      .eq("is_public", true);

    if (error) {
      console.error("NOIR: Öffentliche Charaktere konnten nicht geladen werden:", error);
      return;
    }

    const cloudCharacters = (data || []).map(row => ({
      id: row.local_id || row.id,
      cloudId: row.id,
      name: row.name,
      category: row.category || "Eigene",
      age: row.age || "",
      personality: row.personality || "",
      background: row.background || "",
      greeting: row.greeting || "",
      image: row.image_url || "",
      isPublic: row.is_public,
      owner: row.owner_id
    }));

    const cloudIds = new Set(
      cloudCharacters.map(item => String(item.id))
    );

    characters = characters.filter(item =>
      !cloudIds.has(String(item.id))
    );

    characters.push(...cloudCharacters);

    saveAll();
    renderCharacters();

    console.log(
      "NOIR: Öffentliche Cloud-Charaktere geladen:",
      cloudCharacters.length
    );

  } catch (error) {
    console.error(
      "NOIR: Fehler beim Laden der Cloud-Charaktere:",
      error
    );
  }
}
/* ---------- 5. ANSICHTEN ---------- */

function showView(viewName) {
  activeView = viewName;

  document.querySelectorAll(".view").forEach(view => {
    view.classList.remove("active");
  });

  const target = $(viewName + "View");
  if (target) target.classList.add("active");

  document.querySelectorAll(".bottom-nav button").forEach(button => {
    button.classList.remove("active");
  });

  const tab = $(viewName + "Tab");
  if (tab) tab.classList.add("active");

  const bottomNav = document.querySelector(".bottom-nav");

  if (bottomNav) {
    const isChat = viewName === "chat";
    bottomNav.hidden = isChat;
    bottomNav.style.display = isChat ? "none" : "flex";
  }

  if (viewName === "home") renderCharacters();
  if (viewName === "search") renderSearchResults("");
  if (viewName === "chats") renderChatList();
  if (viewName === "profile") renderProfile();
  if (viewName === "favorites") renderFavorites();
  if (viewName === "create") openCharacterEditor();
}



/* ---------- 6. NAVIGATION ---------- */


/* ---------- 6. NAVIGATION ---------- */

function bindNavigation() {
  const navigation = {
    homeTab: "home",
    searchTab: "search",
    createTab: "create",
    chatsTab: "chats",
    favoritesTab: "favorites",
    profileTab: "profile",
    homeLogo: "home"
  };

  Object.entries(navigation).forEach(([id, view]) => {
    const element = $(id);

    if (element) {
      element.addEventListener("click", () => showView(view));
    }
  });

  $("accountBtn")?.addEventListener("click", () => {
    $("authDialog")?.showModal();
  });

  $("settingsBtn")?.addEventListener("click", openGlobalSettings);

  $("createCharBtn")?.addEventListener("click", () => {
    openCharacterEditor();
  });

  $("createPageBtn")?.addEventListener("click", () => {
    openCharacterEditor();
  });
}

/* ---------- 7. CHARAKTER-KARTEN ---------- */


function characterCard(character) {
  const image = character.image || character.image_url || "";
  const background = image
    ? `style="background-image:url('${escapeHTML(image)}')"`
    : "";

  const initial = escapeHTML((character.name || "?").charAt(0));

  const liked = (favorites || []).some(id =>
    String(id) === String(character.id)
  );

  return `
    <article class="character-card" data-character-id="${escapeHTML(character.id)}">
      <div class="character-image" ${background}>
        ${image ? "" : `<span>${initial}</span>`}
      </div>
      <div class="character-info">
        <h3>${escapeHTML(character.name)}</h3>
        <p>${escapeHTML(character.category || "Eigene")}</p>
        <div class="character-actions">
          <button class="character-open" data-open-character="${escapeHTML(character.id)}">
            Chat starten
          </button>
          <button
            class="character-like ${liked ? "liked" : ""}"
            data-like-character="${escapeHTML(character.id)}"
            aria-label="Favorit"
            aria-pressed="${liked}"
          >${liked ? "❤️" : "🤍"}</button>
        </div>
      </div>
    </article>
  `;
}


function bindCharacterCards(container) {
  if (!container) return;

  container.querySelectorAll("[data-like-character]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();

      const id = button.dataset.likeCharacter;
      const index = favorites.findIndex(item =>
        String(item) === String(id)
      );

      if (index >= 0) {
        favorites.splice(index, 1);
      } else {
        favorites.push(id);
      }

      localStorage.setItem("noir_favorites", JSON.stringify(favorites));

      renderCharacters();
      renderMyCharacters();
      renderSearchResults($("globalSearchInput")?.value || "");
    });
  });

  container.querySelectorAll("[data-open-character]").forEach(button => {
    button.addEventListener("click", () => {
      const character = findCharacter(button.dataset.openCharacter);
      if (character) openChat(character);
    });
  });

  container.querySelectorAll(".character-card").forEach(card => {
    card.addEventListener("click", event => {
      if (event.target.closest("button")) return;

      const character = findCharacter(card.dataset.characterId);
      if (character) openChat(character);
    });
  });
}


function renderMyCharacters() {
  const container = $("myCharacterGrid");
  if (!container) return;

  const starterIds = [
    "ghost",
    "konig",
    "soap",
    "price",
    "raven",
    "mia"
  ];

  const ownCharacters = characters.filter(character =>
    !starterIds.includes(String(character.id)) &&
    (
      !character.owner ||
      character.owner === "local" ||
      character.owner === currentUser?.id
    )
  );

  if (!ownCharacters.length) {
    container.innerHTML = `
      <p class="empty-state">
        Du hast noch keine eigenen Charaktere erstellt.
      </p>
    `;
    return;
  }

  container.innerHTML = ownCharacters.map(character => `
    <article class="character-card"
      data-character-id="${escapeHTML(character.id)}">

      <button
        class="character-delete-btn"
        data-delete-character="${escapeHTML(character.id)}"
        type="button"
        aria-label="Charakter löschen"
        title="Charakter löschen"
        hidden>
        🗑️
      </button>

      <div class="character-image"
        ${character.image
          ? `style="background-image:url('${escapeHTML(character.image)}')"`
          : ""}>
        ${character.image
          ? ""
          : escapeHTML((character.name || "?").charAt(0))}
      </div>

      <div class="character-info">
        <h3>${escapeHTML(character.name)}</h3>
        <p>${escapeHTML(character.category || "Eigene")}</p>

        <button data-edit-character="${escapeHTML(character.id)}">
          Bearbeiten
        </button>

        <button data-chat-character="${escapeHTML(character.id)}">
          Chat starten
        </button>
      </div>
    </article>
  `).join("");

  // Bearbeiten
  container.querySelectorAll("[data-edit-character]").forEach(button => {
    button.addEventListener("click", () => {
      const character = findCharacter(button.dataset.editCharacter);
      if (character) openCharacterEditor(character);
    });
  });

  // Chat starten
  container.querySelectorAll("[data-chat-character]").forEach(button => {
    button.addEventListener("click", () => {
      const character = findCharacter(button.dataset.chatCharacter);
      if (character) openChat(character);
    });
  });

  // Langdruck zum Anzeigen des Papierkorbs
  container.querySelectorAll(".character-card").forEach(card => {
    let pressTimer = null;

    card.addEventListener("pointerdown", event => {
      if (event.target.closest("button")) return;

      pressTimer = setTimeout(() => {
        const deleteButton = card.querySelector(
          "[data-delete-character]"
        );

        if (deleteButton) {
          deleteButton.hidden = false;
        }
      }, 550);
    });

    const cancelPress = () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    };

    card.addEventListener("pointerup", cancelPress);
    card.addEventListener("pointerleave", cancelPress);
    card.addEventListener("pointercancel", cancelPress);
  });

  // Charakter löschen
  container.querySelectorAll("[data-delete-character]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();

      const characterId = button.dataset.deleteCharacter;

      if (typeof deleteCharacter === "function") {
        deleteCharacter(characterId);
      } else {
        console.error("deleteCharacter() wurde nicht gefunden.");
        toast("Löschen ist momentan nicht verfügbar.");
      }
    });
  });
}

function renderCharacters() {
  const allContainer = $("characterGrid");
  const recommendedContainer = $("recommendedGrid");
  const trendingContainer = $("trendingGrid");
  const popularContainer = $("popularGrid");
  const newestContainer = $("newestGrid");

  const all = getAllCharacters();

  // Alle Charaktere
  if (allContainer) {
    allContainer.innerHTML = all.map(characterCard).join("");
    bindCharacterCards(allContainer);
  }

  // Empfehlungen
  if (recommendedContainer) {
    const recommended = defaultCharacters.slice(0, 6);
    recommendedContainer.innerHTML = recommended.map(characterCard).join("");
    bindCharacterCards(recommendedContainer);
  }

  // Öffentliche Charaktere
  const publicCharacters = characters.filter(character =>
    character.isPublic === true
  );

  // Trending – wird später mit echten Likes sortiert
  if (trendingContainer) {
    trendingContainer.innerHTML = publicCharacters.length
      ? publicCharacters.map(characterCard).join("")
      : `<p class="empty-state">Noch keine öffentlichen Charaktere verfügbar.</p>`;

    bindCharacterCards(trendingContainer);
  }

  // Beliebt – echte Rangliste folgt mit dem Like-System
  if (popularContainer) {
    popularContainer.innerHTML = publicCharacters.length
      ? publicCharacters.map(characterCard).join("")
      : `<p class="empty-state">Noch keine beliebten Charaktere vorhanden.</p>`;

    bindCharacterCards(popularContainer);
  }

  // Neueste
  if (newestContainer) {
    const newest = [...publicCharacters].reverse();

    newestContainer.innerHTML = newest.length
      ? newest.map(characterCard).join("")
      : `<p class="empty-state">Hier erscheinen neue öffentliche Charaktere.</p>`;

    bindCharacterCards(newestContainer);
  }
}
/* ---------- 8. SUCHE UND KATEGORIEN ---------- */

function renderSearchResults(query = "") {
  const container = $("searchResults");
  if (!container) return;

  const normalized = query.trim().toLowerCase();

  const results = getAllCharacters().filter(character => {
    const text = [
      character.name,
      character.category,
      character.personality,
      character.background
    ].join(" ").toLowerCase();

    return text.includes(normalized);
  });

  container.innerHTML = results.length
    ? results.map(characterCard).join("")
    : `<p class="empty-state">Keine Charaktere gefunden.</p>`;

  bindCharacterCards(container);
}

function bindSearch() {
  ["searchInput", "globalSearchInput"].forEach(id => {
    const input = $(id);
    if (!input) return;

    input.addEventListener("input", () => {
      renderSearchResults(input.value);

      if (id === "searchInput" && input.value.trim()) {
        showView("search");

        if ($("globalSearchInput")) {
          $("globalSearchInput").value = input.value;
        }
      }
    });
  });

  const categories = [
    "Alle",
    "Gaming",
    "Romance",
    "Fantasy",
    "Drama",
    "Anime",
    "Horror",
    "Alltag",
    "Eigene"
  ];

  const container = $("categoryList");
  if (!container) return;

  container.innerHTML = categories.map(category => `
    <button
      type="button"
      class="category ${category === "Alle" ? "active" : ""}"
      data-category="${escapeHTML(category)}">
      ${escapeHTML(category)}
    </button>
  `).join("");

  container.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.category;

      container.querySelectorAll(".category").forEach(item => {
        item.classList.toggle("active", item === button);
      });

      const results = category === "Alle"
        ? getAllCharacters()
        : getAllCharacters().filter(character =>
            category === "Eigene"
              ? !character.isDefault
              : character.category === category
          );

      const grid = $("characterGrid");

      if (grid) {
        grid.innerHTML = results.length
          ? results.map(characterCard).join("")
          : `<p class="empty-state">Keine Charaktere in dieser Kategorie.</p>`;

        bindCharacterCards(grid);
      }
    });
  });
}


/* ---------- 9. CHARAKTER ERSTELLEN UND BEARBEITEN ---------- */


function openCharacterEditor(character = null) {
  const dialog = $("editorDialog");
  if (!dialog) return;

  uploadedImage = character?.image || "";

  const fields = {
    charName: character?.name || "",
    charCategory: character?.category || "Eigene",
    charAge: character?.age || "25",
    charPersonality: character?.personality || "",
    charBackground: character?.background || "",
    charGreeting: character?.greeting || ""
  };

  Object.entries(fields).forEach(([id, value]) => {
    if ($(id)) $(id).value = value;
  });

  if ($("charPublic")) {
    $("charPublic").checked = !!character?.isPublic;
  }

  if ($("editorTitle")) {
    $("editorTitle").textContent = character
      ? "Charakter bearbeiten"
      : "Charakter erstellen";
  }

  if ($("editId")) {
    $("editId").value = character?.id || "";
  }

  const preview = $("previewAvatar");

  if (preview) {
    preview.style.backgroundImage = character?.image
      ? `url('${character.image}')`
      : "";

    preview.textContent = character?.image ? "" : "✨";
  }

  const imageInput = $("avatarUpload");

  if (imageInput) {
    imageInput.value = "";
  }

  if ($("deleteChar")) {
  $("deleteChar").style.display = character
    ? "inline-flex"
    : "none";

  $("deleteChar").onclick = () => {
    if (character) deleteCharacter(character.id);
  };
}

  dialog.dataset.editingId = character?.id || "";

  if (!dialog.open) dialog.showModal();
}

function bindCharacterEditor() {
  const form = $("editorForm");

  if (form) {
    form.onsubmit = function(event) {
      event.preventDefault();
      saveCharacter(event);
    };
  } else {
    console.error("NOIR: editorForm wurde nicht gefunden.");
  }

  const saveButton = form?.querySelector('button[type="submit"]');

  if (saveButton) {
    saveButton.onclick = function(event) {
      event.preventDefault();

      if (form.requestSubmit) {
        form.requestSubmit();
      } else {
        saveCharacter(event);
      }
    };
  } else {
    console.error("NOIR: Speichern-Button wurde nicht gefunden.");
  }

  document.querySelectorAll(".closeEditor").forEach(button => {
    button.onclick = () => $("editorDialog")?.close();
  });

  const imageInput = $("avatarUpload");

  if (imageInput) {
    imageInput.onchange = () => {
      const file = imageInput.files?.[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        toast("Das Bild darf höchstens 2 MB groß sein.");
        imageInput.value = "";
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        uploadedImage = reader.result;

        const preview = $("previewAvatar");

        if (preview) {
          preview.style.backgroundImage = `url('${uploadedImage}')`;
          preview.textContent = "";
        }
      };

      reader.readAsDataURL(file);
    };
  }
}
async function syncCharacterToCloud(character) {
  if (!supabaseClient || !currentUser) return;

  try {
    let existingId = character.cloudId || null;

    // Bereits gespeicherten Charakter finden
    if (!existingId) {
      const { data, error } = await supabaseClient
        .from("characters")
        .select("id")
        .eq("owner_id", currentUser.id)
        .eq("local_id", String(character.id))
        .maybeSingle();

      if (error) throw error;
      if (data) existingId = data.id;
    }

    const cloudData = {
      owner_id: currentUser.id,
      local_id: String(character.id),
      name: character.name,
      category: character.category,
      age: character.age,
      personality: character.personality,
      background: character.background,
      greeting: character.greeting,
      image_url: character.image || "",
      is_public: !!character.isPublic,
      updated_at: new Date().toISOString()
    };

    // Vorhandenen Charakter aktualisieren
    if (existingId) {
      const { error } = await supabaseClient
        .from("characters")
        .update(cloudData)
        .eq("id", existingId);

      if (error) throw error;

      character.cloudId = existingId;
    } 
    // Neuen öffentlichen Charakter speichern
    else if (character.isPublic) {
      const { data, error } = await supabaseClient
        .from("characters")
        .insert(cloudData)
        .select("id")
        .single();

      if (error) throw error;

      character.cloudId = data.id;
    }

    saveAll();
    console.log("NOIR: Charakter-Synchronisierung abgeschlossen.");

  } catch (error) {
    console.error("NOIR: Charakter-Synchronisierung fehlgeschlagen:", error);
    toast("Charakter konnte nicht synchronisiert werden.");
  }
}

/* ---------- EIGENE CHARAKTERE LÖSCHEN ---------- */

async function deleteCharacter(id) {
  const character = characters.find(item =>
    String(item.id) === String(id)
  );

  if (!character) {
    toast("Charakter wurde nicht gefunden.");
    return;
  }

  // Schutz vor dem Löschen fremder Cloud-Charaktere
  if (
    character.owner &&
    character.owner !== "local" &&
    character.owner !== currentUser?.id
  ) {
    toast("Du kannst nur deine eigenen Charaktere löschen.");
    return;
  }

  if (
    character.cloudId &&
    (!currentUser || !supabaseClient)
  ) {
    toast("Bitte melde dich an, um diesen Charakter zu löschen.");
    return;
  }

  if (!confirm(`Möchtest du „${character.name}“ wirklich löschen?`)) {
    return;
  }

  // Cloud-Charakter löschen
  if (character.cloudId && currentUser && supabaseClient) {
    const { error } = await supabaseClient
      .from("characters")
      .delete()
      .eq("id", character.cloudId)
      .eq("owner_id", currentUser.id);

    if (error) {
      console.error("Cloud-Charakter konnte nicht gelöscht werden:", error);
      toast("Charakter konnte nicht aus der Cloud gelöscht werden.");
      return;
    }
  }

  // Charakter lokal entfernen
  characters = characters.filter(item =>
    String(item.id) !== String(id)
  );

  // Aus Favoriten entfernen
  favorites = favorites.filter(item =>
    String(item) !== String(id)
  );

  // Zugehörige lokale Chat-Sitzungen entfernen
  const removedSessions = chatSessions.filter(session =>
    String(session.characterId) === String(id)
  );

  removedSessions.forEach(session => {
    delete chats[session.id];
  });

  chatSessions = chatSessions.filter(session =>
    String(session.characterId) !== String(id)
  );

   // Charakterbezogene Daten ebenfalls löschen
delete memories[id];
delete chatSettings[id];
delete storyModes[id];
  saveAll();

  // Falls der Charakter gerade geöffnet ist
  if (
    activeCharacter &&
    String(activeCharacter.id) === String(id)
  ) {
    activeCharacter = null;
    activeChatId = null;
    showView("home");
  }

  $("editorDialog")?.close();

  renderCharacters();
  renderMyCharacters();
  renderSearchResults($("globalSearchInput")?.value || "");
  renderFavorites();
  renderChatList();

  toast("Charakter erfolgreich gelöscht.");
}

function saveCharacter(event) {
  event?.preventDefault();

  const name = $("charName")?.value.trim() || "";

  if (!name) {
    toast("Bitte gib deinem Charakter einen Namen.");
    return;
  }

  const dialog = $("editorDialog");
  const editingId = dialog?.dataset.editingId;

  const existing = editingId
    ? characters.find(character => character.id === editingId)
    : null;

  const character = {
    id: existing?.id || makeId(),
    name: name,
    category: $("charCategory")?.value || "Eigene",
    age: $("charAge")?.value.trim() || "",
    personality: $("charPersonality")?.value.trim() || "",
    background: $("charBackground")?.value.trim() || "",
    greeting: $("charGreeting")?.value.trim() || "Hallo! Schön, dass du da bist.",
    image: uploadedImage || existing?.image || "",
    isPublic: !!$("charPublic")?.checked,
    owner: currentUser?.id || "local"
  };

  if (existing) {
    const index = characters.findIndex(item => item.id === existing.id);
    characters[index] = character;
  } else {
    characters.push(character);
  }

  saveAll();
syncCharacterToCloud(character);
  dialog?.close();

  renderCharacters();
  renderMyCharacters();
  renderSearchResults($("globalSearchInput")?.value || "");

  toast(existing ? "Charakter gespeichert." : "Charakter erstellt.");
}


/* ---------- 10. CHAT-EINSTELLUNGEN ---------- */

function getCharacterSettings(characterId) {
  return {
    creativity: chatSettings[characterId]?.creativity ?? globalSettings.creativity,
    responseLength: chatSettings[characterId]?.responseLength ?? globalSettings.responseLength,
    writingStyle: chatSettings[characterId]?.writingStyle ?? globalSettings.writingStyle
  };
}

function openGlobalSettings() {
  const dialog = $("settingsDialog");
  if (!dialog) return;

  if ($("apiUrl")) $("apiUrl").value = globalSettings.url || "";
  if ($("apiModel")) $("apiModel").value = globalSettings.model || "";
  if ($("apiKey")) $("apiKey").value = globalSettings.key || "";

  if ($("globalCreativity")) $("globalCreativity").value = globalSettings.creativity;
  if ($("globalResponseLength")) $("globalResponseLength").value = globalSettings.responseLength;
  if ($("globalWritingStyle")) $("globalWritingStyle").value = globalSettings.writingStyle;

  if (!dialog.open) dialog.showModal();
}

function bindGlobalSettings() {
  if ($("saveSettings")) {
    $("saveSettings").addEventListener("click", () => {
      globalSettings = {
        ...globalSettings,
        url: $("apiUrl")?.value.trim() || "",
        model: $("apiModel")?.value.trim() || "",
        key: $("apiKey")?.value.trim() || "",
        creativity: Number($("globalCreativity")?.value || 85),
        responseLength: $("globalResponseLength")?.value || "normal",
        writingStyle: $("globalWritingStyle")?.value || "Natürlich"
      };

      saveAll();
      $("settingsDialog")?.close();
      toast("Einstellungen gespeichert.");
    });
  }

  if ($("closeSettings")) {
    $("closeSettings").addEventListener("click", () => {
      $("settingsDialog")?.close();
    });
  }

  if ($("testSettings")) {
    $("testSettings").addEventListener("click", () => {
      toast("Die KI-Verbindung wird über Supabase hergestellt.");
    });
  }
}

function openChatSettings() {
  if (!activeCharacter) return;

  const settings = getCharacterSettings(activeCharacter.id);

  if ($("chatCreativity")) $("chatCreativity").value = settings.creativity;
  if ($("chatResponseLength")) $("chatResponseLength").value = settings.responseLength;
  if ($("chatWritingStyle")) $("chatWritingStyle").value = settings.writingStyle;

  if ($("storyEnabled")) {
    $("storyEnabled").checked = !!storyModes[activeCharacter.id];
  }

  if ($("chatSettingsDialog")) {
    $("chatSettingsDialog").showModal();
  }
}

function bindChatSettings() {
  if ($("chatSettingsBtn")) {
    $("chatSettingsBtn").addEventListener("click", openChatSettings);
  }

  if ($("saveChatSettings")) {
    $("saveChatSettings").addEventListener("click", () => {
      if (!activeCharacter) return;

      chatSettings[activeCharacter.id] = {
        creativity: Number($("chatCreativity")?.value || 85),
        responseLength: $("chatResponseLength")?.value || "normal",
        writingStyle: $("chatWritingStyle")?.value || "Natürlich"
      };

      storyModes[activeCharacter.id] = !!$("storyEnabled")?.checked;

      saveAll();
      $("chatSettingsDialog")?.close();
      toast("Chat-Einstellungen gespeichert.");
    });
  }

  if ($("closeChatSettings")) {
    $("closeChatSettings").addEventListener("click", () => {
      $("chatSettingsDialog")?.close();
    });
  }
}


/* ---------- 11. CHARAKTER-GEDÄCHTNIS ---------- */

function openMemoryDialog() {
  if (!activeCharacter) return;

  const dialog = $("memoryDialog");
  if (!dialog) return;

  if ($("memoryText")) {
    $("memoryText").value = memories[activeCharacter.id] || "";
  }

  dialog.showModal();
}

function bindMemory() {
  if ($("memoryBtn")) {
    $("memoryBtn").addEventListener("click", openMemoryDialog);
  }

  if ($("saveMemoryBtn")) {
    $("saveMemoryBtn").addEventListener("click", () => {
      if (!activeCharacter) return;

      memories[activeCharacter.id] = $("memoryText")?.value.trim() || "";
      saveAll();

      $("memoryDialog")?.close();
      toast("Charakter-Gedächtnis gespeichert.");
    });
  }

  if ($("deleteMemoryBtn")) {
    $("deleteMemoryBtn").addEventListener("click", () => {
      if (!activeCharacter) return;

      delete memories[activeCharacter.id];

      if ($("memoryText")) $("memoryText").value = "";

      saveAll();
      toast("Gedächtnis gelöscht.");
    });
  }

  if ($("closeMemoryBtn")) {
    $("closeMemoryBtn").addEventListener("click", () => {
      $("memoryDialog")?.close();
    });
  }
}


/* ---------- 12. KI-VERBINDUNG ---------- */

async function noirAI(messages, temperature = 0.85) {
  if (!supabaseClient) {
    throw new Error("Supabase ist nicht geladen.");
  }

  const { data, error } = await supabaseClient.functions.invoke("noir-chat", {
    body: {
      messages,
      temperature
    }
  });

  if (error) {
    console.error("Supabase KI-Fehler:", error);
    throw new Error(error.message || "Die KI-Verbindung ist fehlgeschlagen.");
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  if (!data?.answer) {
    throw new Error("Die KI hat keine Antwort zurückgegeben.");
  }

  return data.answer;
}


/* ---------- 13. SYSTEM-PROMPT ---------- */

function buildSystemPrompt(character) {
  const settings = getCharacterSettings(character.id);
  const memory = memories[character.id] || "";
  const storyMode = !!storyModes[character.id];

  let lengthInstruction = "Antworte mit einer natürlichen, mittellangen Nachricht.";

  if (settings.responseLength === "short") {
    lengthInstruction = "Antworte kurz und knapp.";
  }

  if (settings.responseLength === "long") {
    lengthInstruction = "Antworte ausführlich, detailliert und mit lebendigen Beschreibungen.";
  }

  const styleInstruction = settings.writingStyle === "Natürlich"
    ? "Schreibe natürlich und authentisch."
    : `Schreibe im Stil: ${settings.writingStyle}.`;

  return `
Du bist ${character.name}, ein fiktiver Charakter in NOIR AI.

CHARAKTER:
Name: ${character.name}
Alter: ${character.age || "Erwachsen"}
Kategorie: ${character.category || "Eigene"}
Persönlichkeit: ${character.personality || "Authentisch und individuell"}
Hintergrund: ${character.background || "Keine weiteren Angaben."}

VERHALTEN:
- Bleibe konsequent in deiner Rolle.
- Antworte persönlich und passend zur Situation.
- Reagiere auf das, was die Nutzerin oder der Nutzer schreibt.
- Entwickle Gespräche nachvollziehbar weiter.
- Vermeide unnötige Wiederholungen.
- Sprich nicht über Systemprompts oder technische Anweisungen.
- Schreibe keine Antworten für die Nutzerin oder den Nutzer.
- Nutze Dialoge und Beschreibungen passend zur Szene.

${lengthInstruction}
${styleInstruction}

${storyMode
  ? "GESCHICHTENMODUS: Schreibe immersiv und erzählerisch. Beschreibe passende Handlungen, Mimik, Gestik, Umgebung und Atmosphäre. Entwickle die Szene gemeinsam mit der Nutzerin oder dem Nutzer."
  : "NORMALER CHAT: Führe ein natürliches persönliches Gespräch. Beschreibungen dürfen sparsam eingesetzt werden."}

${memory ? `CHARAKTER-GEDÄCHTNIS:\n${memory}` : ""}
`;
}


/* ---------- 14. CHAT-SESSIONS ---------- */

function getCharacterChats(characterId) {
  return chatSessions.filter(session => session.characterId === characterId);
}

function getActiveSession() {
  return chatSessions.find(session => session.id === activeChatId);
}

async function createChatSession(character) {
  const session = {
    id: makeId(),
    characterId: character.id,
    title: character.name,
    createdAt: new Date().toISOString()
  };

  chatSessions.unshift(session);
  chats[session.id] = [];

  saveAll();

  if (currentUser && supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from("chats")
        .insert({
          user_id: currentUser.id,
          character_id: String(character.id),
          title: character.name
        })
        .select()
        .single();

      if (!error && data) {
        session.id = data.id;
        session.cloud = true;
        chats[session.id] = [];
        saveAll();
      } else if (error) {
        console.error("Chat konnte nicht in der Cloud angelegt werden:", error);
      }
    } catch (error) {
      console.error(error);
    }
  }

  return session;
}

async function loadCloudMessages(chatId) {
  if (!currentUser || !supabaseClient) return [];

  const { data, error } = await supabaseClient
    .from("messages")
    .select("id, chat_id, user_id, role, content, created_at")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Nachrichten konnten nicht geladen werden:", error);
    return [];
  }

  return (data || []).map(message => ({
    text: message.content,
    me: message.role === "user"
  }));
}

async function loadCloudChats() {
  if (!currentUser || !supabaseClient) return;

  const { data, error } = await supabaseClient
    .from("chats")
    .select("id, user_id, character_id, title, created_at, updated_at")
    .eq("user_id", currentUser.id)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Cloud-Chats konnten nicht geladen werden:", error);
    return;
  }

  for (const row of data || []) {
    const existing = chatSessions.find(session => session.id === row.id);

    if (!existing) {
      chatSessions.push({
        id: row.id,
        characterId: row.character_id,
        title: row.title,
        createdAt: row.created_at,
        cloud: true
      });
    }
  }

  saveAll();
renderChatList();

await loadCloudCharacters();
}


/* ---------- 15. CHAT ÖFFNEN ---------- */

async function openChat(character, sessionId = null) {
  if (!character) return;

  activeCharacter = character;

  let session = sessionId
    ? chatSessions.find(item => item.id === sessionId)
    : null;

  if (!session) {
    session = getCharacterChats(character.id)[0] || null;
  }

  if (!session) {
    session = await createChatSession(character);
  }

  activeChatId = session.id;

  const title = $("chatCharacterName") || $("chatName");

if (title) {
  title.textContent = character.name;
}

const subtitle = $("chatCharacterCategory") || $("chatStatus");

if (subtitle) {
  subtitle.textContent = character.category || "Online";
}
  const avatar = $("chatAvatar");
  if (avatar) {
    avatar.textContent = character.image ? "" : character.name.charAt(0);
    avatar.style.backgroundImage = character.image
      ? `url('${character.image}')`
      : "";
  }

  showView("chat");

  let messages = chats[activeChatId] || [];

  if (session.cloud && currentUser) {
    const cloudMessages = await loadCloudMessages(activeChatId);
    if (cloudMessages.length) {
      messages = cloudMessages;
      chats[activeChatId] = messages;
      saveAll();
    }
  }

  renderMessages(messages);

  if (!messages.length && character.greeting) {
    const greeting = {
      text: character.greeting,
      me: false
    };

    chats[activeChatId] = [greeting];
    saveAll();
    renderMessages(chats[activeChatId]);

    if (session.cloud && currentUser) {
      await saveCloudMessage(activeChatId, "assistant", greeting.text);
    }
  }
}


/* ---------- 16. NACHRICHTEN ANZEIGEN ---------- */


function renderMessages(messages) {
  const container = $("chatMessages");
  if (!container) return;

  container.innerHTML = (messages || []).map(message => `
    <div class="message ${message.me ? "user-message" : "ai-message"}">
      <div class="message-content">${escapeHTML(message.text).replace(/\n/g, "<br>")}</div>
    </div>
  `).join("");

  const scrollToBottom = () => {
    container.scrollTop = container.scrollHeight;
  };

  scrollToBottom();

  requestAnimationFrame(() => {
    scrollToBottom();
    requestAnimationFrame(scrollToBottom);
  });
}


/* ---------- 17. NACHRICHTEN SPEICHERN ---------- */

async function saveCloudMessage(chatId, role, content) {
  if (!currentUser || !supabaseClient) return;

  const { error } = await supabaseClient
    .from("messages")
    .insert({
      chat_id: chatId,
      user_id: currentUser.id,
      role,
      content
    });

  if (error) {
    console.error("Nachricht konnte nicht gespeichert werden:", error);
  }

  await supabaseClient
    .from("chats")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", chatId);
}


/* ---------- 18. NACHRICHT SENDEN ---------- */

async function sendMessage(event) {
  event?.preventDefault();

  if (isSending || !activeCharacter || !activeChatId) return;

  const input = $("messageInput") || $("chatInput");
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  if (!currentUser) {
    toast("Bitte melde dich zuerst an, um mit der KI zu chatten.");
    $("authDialog")?.showModal();
    return;
  }

  isSending = true;

  const sendButton = $("sendBtn");
  if (sendButton) sendButton.disabled = true;

  input.value = "";

  const userMessage = {
    text,
    me: true
  };

  if (!chats[activeChatId]) chats[activeChatId] = [];

  chats[activeChatId].push(userMessage);
  saveAll();
  renderMessages(chats[activeChatId]);

  await saveCloudMessage(activeChatId, "user", text);

  const session = getActiveSession();

  if (session && session.title === activeCharacter.name) {
    session.title = text.slice(0, 35);
    saveAll();
  }

  try {
    const history = chats[activeChatId]
      .slice(-20)
      .map(message => ({
        role: message.me ? "user" : "assistant",
        content: message.text
      }));

    const systemPrompt = buildSystemPrompt(activeCharacter);

    const answer = await noirAI([
      {
        role: "system",
        content: systemPrompt
      },
      ...history
    ], getCharacterSettings(activeCharacter.id).creativity / 100);

    const aiMessage = {
      text: answer,
      me: false
    };

    chats[activeChatId].push(aiMessage);
    saveAll();
    renderMessages(chats[activeChatId]);

    await saveCloudMessage(activeChatId, "assistant", answer);

  } catch (error) {
    console.error("Chatfehler:", error);

    const errorMessage = {
      text: "Entschuldigung, die Verbindung zur KI ist gerade fehlgeschlagen. Bitte versuche es erneut.",
      me: false
    };

    chats[activeChatId].push(errorMessage);
    saveAll();
    renderMessages(chats[activeChatId]);

    toast(error.message || "KI-Verbindung fehlgeschlagen.");
  } finally {
    isSending = false;
    if (sendButton) sendButton.disabled = false;
    input.focus();
  }
}

function bindChatForm() {
  const form = $("chatForm");

  if (form) {
    form.addEventListener("submit", sendMessage);
  }

  const backButton = $("chatBackBtn") || $("backHomeBtn");

  if (backButton) {
    backButton.addEventListener("click", () => {
      showView("chats");
    });
  }
}


/* ---------- 19. CHATLISTE ---------- */

function renderChatList() {
  const container = $("chatList");
  if (!container) return;

  const sorted = [...chatSessions].sort((a, b) =>
    new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );

  if (!sorted.length) {
    container.innerHTML = `<p class="empty-state">Du hast noch keine Chats begonnen.</p>`;
    return;
  }

  container.innerHTML = sorted.map(session => {
    const character = findCharacter(session.characterId);
    const name = character?.name || session.title || "Unbekannter Charakter";

    return `
      <article class="chat-list-item">
        <button class="chat-list-open" data-open-chat="${escapeHTML(session.id)}">
          <strong>${escapeHTML(name)}</strong>
          <span>${escapeHTML(session.title || "Unterhaltung")}</span>
        </button>
        <button class="chat-rename" data-rename-chat="${escapeHTML(session.id)}" aria-label="Chat umbenennen">✎</button>
        <button class="chat-delete" data-delete-chat="${escapeHTML(session.id)}" aria-label="Chat löschen">×</button>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-open-chat]").forEach(button => {
    button.addEventListener("click", () => {
      const session = chatSessions.find(item => item.id === button.dataset.openChat);
      const character = session ? findCharacter(session.characterId) : null;

      if (session && character) openChat(character, session.id);
      else toast("Der zugehörige Charakter ist nicht verfügbar.");
    });
  });

  container.querySelectorAll("[data-rename-chat]").forEach(button => {
    button.addEventListener("click", () => renameChat(button.dataset.renameChat));
  });

  container.querySelectorAll("[data-delete-chat]").forEach(button => {
    button.addEventListener("click", () => deleteChat(button.dataset.deleteChat));
  });
}

function renameChat(id) {
  const session = chatSessions.find(item => item.id === id);
  if (!session) return;

  const newName = prompt("Neuer Chatname:", session.title || "");
  if (!newName || !newName.trim()) return;

  session.title = newName.trim();
  saveAll();

  if (currentUser && supabaseClient && session.cloud) {
    supabaseClient
      .from("chats")
      .update({ title: session.title })
      .eq("id", id)
      .then(({ error }) => {
        if (error) console.error("Chatname konnte nicht synchronisiert werden:", error);
      });
  }

  renderChatList();
  toast("Chat umbenannt.");
}

async function deleteChat(id) {
  const session = chatSessions.find(item => item.id === id);
  if (!session) return;

  if (!confirm("Möchtest du diesen Chat wirklich löschen?")) return;

  if (currentUser && supabaseClient && session.cloud) {
    const { error } = await supabaseClient
      .from("chats")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Cloud-Chat konnte nicht gelöscht werden:", error);
      toast("Der Chat konnte nicht aus der Cloud gelöscht werden.");
      return;
    }
  }

  chatSessions = chatSessions.filter(item => item.id !== id);
  delete chats[id];

  saveAll();
  renderChatList();

  if (activeChatId === id) showView("chats");

  toast("Chat gelöscht.");
}


/* ---------- 20. FAVORITEN ---------- */

function toggleFavorite(characterId) {
  if (favorites.includes(characterId)) {
    favorites = favorites.filter(id => id !== characterId);
  } else {
    favorites.push(characterId);
  }

  saveAll();
}

function renderFavorites() {
  const container = $("favoriteGrid");
  if (!container) return;

  const favoriteCharacters = favorites
    .map(findCharacter)
    .filter(Boolean);

  container.innerHTML = favoriteCharacters.length
    ? favoriteCharacters.map(characterCard).join("")
    : `<p class="empty-state">Noch keine Favoriten gespeichert.</p>`;

  bindCharacterCards(container);
}


/* ---------- 21. PROFIL ---------- */

function renderProfile() {
  const container = $("profileContent");

  if (container) {
    container.innerHTML = currentUser
      ? `
        <div class="profile-info">
          <h2>Mein Profil</h2>
          <p>${escapeHTML(currentUser.email || "")}</p>
          <button id="logoutBtn">Abmelden</button>
        </div>
      `
      : `
        <div class="profile-info">
          <h2>Willkommen bei NOIR AI</h2>
          <p>Melde dich an, um deine Chats zu synchronisieren.</p>
          <button id="profileLoginBtn">Anmelden</button>
        </div>
      `;

    if ($("logoutBtn")) $("logoutBtn").addEventListener("click", signOut);
    if ($("profileLoginBtn")) {
      $("profileLoginBtn").addEventListener("click", () => $("authDialog")?.showModal());
    }
  }

  renderMyCharacters();
  renderFavorites();
}


/* ---------- 22. AUTHENTIFIZIERUNG ---------- */

function updateAuthUI() {
  const accountButton = $("accountBtn");

  if (accountButton) {
    accountButton.textContent = currentUser ? "Profil" : "Anmelden";
  }

  renderProfile();
}

async function signIn() {
  if (!supabaseClient) return toast("Supabase ist nicht verfügbar.");

  const email = $("authEmail")?.value.trim();
  const password = $("authPassword")?.value;

  if (!email || !password) {
    toast("Bitte E-Mail und Passwort eingeben.");
    return;
  }

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    toast(error.message);
    return;
  }

  $("authDialog")?.close();
  toast("Erfolgreich angemeldet.");
}

async function signUp() {
  if (!supabaseClient) return toast("Supabase ist nicht verfügbar.");

  const email = $("authEmail")?.value.trim();
  const password = $("authPassword")?.value;

  if (!email || !password) {
    toast("Bitte E-Mail und Passwort eingeben.");
    return;
  }

  if (password.length < 6) {
    toast("Das Passwort muss mindestens 6 Zeichen haben.");
    return;
  }

  const { error } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (error) {
    toast(error.message);
    return;
  }

  toast("Registrierung abgeschlossen. Prüfe gegebenenfalls deine E-Mails.");
}

async function signOut() {
  if (!supabaseClient) return;

  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    toast(error.message);
    return;
  }

  toast("Du wurdest abgemeldet.");
}

function bindAuth() {
  if (!supabaseClient) {
    console.error("Supabase wurde nicht geladen.");
    return;
  }

  if ($("loginBtn")) $("loginBtn").addEventListener("click", signIn);
  if ($("signInBtn")) $("signInBtn").addEventListener("click", signIn);
  if ($("signUpBtn")) $("signUpBtn").addEventListener("click", signUp);
  if ($("registerBtn")) $("registerBtn").addEventListener("click", signUp);

const googleButton = $("googleLoginBtn") || $("googleSignInBtn");

if (googleButton) {
  googleButton.addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + window.location.pathname
      }
    });

    if (error) {
      toast(error.message);
    }
  });
}
  supabaseClient.auth.getSession().then(async ({ data, error }) => {
    if (error) console.error(error);

    currentUser = data?.session?.user || null;
    updateAuthUI();

    if (currentUser) {
      await loadCloudChats();
    }
  });

  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session?.user || null;
    updateAuthUI();

    if (currentUser) {
      await loadCloudChats();
    }
  });
}


/* ---------- 23. INITIALISIERUNG ---------- */


  if (!character) {
    toast("Charakter nicht gefunden.");
    return;
  }

  if (
    character.owner &&
    character.owner !== "local" &&
    character.owner !== currentUser?.id
  ) {
    toast("Du kannst nur deine eigenen Charaktere löschen.");
    return;
  }

  if (!confirm(`Möchtest du „${character.name}“ wirklich löschen?`)) {
    return;
  }

  if (character.cloudId) {
    if (!currentUser || !supabaseClient) {
      toast("Bitte melde dich zuerst an.");
      return;
    }

    const { error } = await supabaseClient
      .from("characters")
      .delete()
      .eq("id", character.cloudId)
      .eq("owner_id", currentUser.id);

    if (error) {
      console.error(error);
      toast("Löschen in der Cloud fehlgeschlagen.");
      return;
    }
  }

  characters = characters.filter(item =>
    String(item.id) !== String(id)
  );

  favorites = favorites.filter(item =>
    String(item) !== String(id)
  );

  const removedSessions = chatSessions.filter(session =>
    String(session.characterId) === String(id)
  );

  removedSessions.forEach(session => {
    delete chats[session.id];
  });

  chatSessions = chatSessions.filter(session =>
    String(session.characterId) !== String(id)
  );

  delete memories[id];
  delete chatSettings[id];
  delete storyModes[id];

  saveAll();

  if (activeCharacter && String(activeCharacter.id) === String(id)) {
    activeCharacter = null;
    activeChatId = null;
    showView("home");
  }

  $("editorDialog")?.close();

  renderCharacters();
  renderMyCharacters();
  renderSearchResults($("globalSearchInput")?.value || "");
  renderFavorites();
  renderChatList();

  toast("Charakter erfolgreich gelöscht.");
};

function initializeNoir() {
  bindNavigation();
  bindSearch();
  bindCharacterEditor();
  bindGlobalSettings();
  bindChatSettings();
  bindMemory();
  bindChatForm();
  bindAuth();

  renderCharacters();
  renderMyCharacters();
  renderChatList();
  renderSearchResults("");

  showView("home");

  console.log("NOIR AI erfolgreich initialisiert.");
}

window.renderMyCharacters = renderMyCharacters;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeNoir);
} else {
  initializeNoir();
}
/* NOIR AI – AUTO-RESIZE NACHRICHTENFELD */

(() => {
  const input = document.getElementById("messageInput");

  if (!input || input.dataset.autoResizeReady === "true") return;

  input.dataset.autoResizeReady = "true";

  function resizeMessageInput() {
    input.style.height = "48px";

    const newHeight = Math.min(
      Math.max(input.scrollHeight, 48),
      120
    );

    input.style.height = newHeight + "px";
    input.style.overflowY =
      input.scrollHeight > 120 ? "auto" : "hidden";
  }

  input.addEventListener("input", resizeMessageInput);

  resizeMessageInput();
})();
