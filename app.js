
/* =========================================
   NOIR AI – Hauptprogramm
   ========================================= */

// 1. SUPABASE VERBINDUNG
const SUPABASE_URL = "https://ywkurhuuhgvguvfgkvac.supabase.co";

// Hier deinen bisherigen Supabase Publishable Key einsetzen:
const SUPABASE_ANON_KEY = "sb_publishable_pzppr8jGPamtpDvGQ4fxtA_MD14SdLH";

const supabaseClient =
  window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;


// 2. SPEICHER UND GRUNDDATEN
const STORAGE = {
  characters: "noir_chars",
  chats: "noir_chats",
  chatRecords: "noir_chat_records",
  settings: "noir_settings",
  memories: "noir_memories",
  chatSettings: "noir_chat_settings"
};

const defaultSettings = {
  creativity: 85,
  responseLength: "normal",
  style: "Natürlich"
};

let currentUser = null;
let activeCharacter = null;
let uploadedImage = null;
let isSending = false;
let isAdmin = false;
let currentCategory = "Alle";

const $ = id => document.getElementById(id);

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let characters = readStorage(STORAGE.characters, []);
let chats = readStorage(STORAGE.chats, {});
let chatRecords = readStorage(STORAGE.chatRecords, {});
let activeChatId = null;
let settings = {
  ...defaultSettings,
  ...readStorage(STORAGE.settings, {})
};
let memories = readStorage(STORAGE.memories, {});
let chatSettings = readStorage(STORAGE.chatSettings, {});

function saveAll() {
  writeStorage(STORAGE.chatRecords, chatRecords);
  writeStorage(STORAGE.characters, characters);
  writeStorage(STORAGE.chats, chats);
  writeStorage(STORAGE.settings, settings);
  writeStorage(STORAGE.memories, memories);
  writeStorage(STORAGE.chatSettings, chatSettings);
}

function makeId() {
  return "noir_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function openDialog(id) {
  const dialog = $(id);
  if (dialog && !dialog.open) dialog.showModal();
}

function closeDialog(id) {
  const dialog = $(id);
  if (dialog?.open) dialog.close();
}


// 3. BEISPIELCHARAKTERE
const starterCharacters = [
  {
    id: "starter_alex",
    name: "Alex",
    category: "Romance",
    age: 25,
    personality: "Charmant, geheimnisvoll, selbstbewusst und aufmerksam.",
    background: "Alex hat eine geheimnisvolle Vergangenheit und lässt nur wenige Menschen wirklich an sich heran.",
    greeting: "Da bist du ja. Ich habe gehofft, dass du heute noch vorbeikommst.",
    image: "",
    isPublic: true,
    owner: "NOIR"
  },
  {
    id: "starter_luna",
    name: "Luna",
    category: "Fantasy",
    age: 23,
    personality: "Ruhig, intelligent, magisch und neugierig.",
    background: "Luna lebt in einer Welt voller Magie und verborgener Geheimnisse.",
    greeting: "Willkommen, Reisende*r. Ich spüre, dass dein Weg dich nicht zufällig hierhergeführt hat.",
    image: "",
    isPublic: true,
    owner: "NOIR"
  },
  {
    id: "starter_noah",
    name: "Noah",
    category: "Drama",
    age: 27,
    personality: "Direkt, loyal, nachdenklich und humorvoll.",
    background: "Noah versucht, sein Leben neu zu ordnen und alte Fehler hinter sich zu lassen.",
    greeting: "Hey. Schön, dich zu sehen. Wie war dein Tag?",
    image: "",
    isPublic: true,
    owner: "NOIR"
  }
];

function getAllCharacters() {
  return [...starterCharacters, ...characters];
}

function renderCharacters() {
  const container = $("characterGrid");
  if (!container) return;

  const query = ($("searchInput")?.value || "").trim().toLowerCase();

  const results = getAllCharacters().filter(character => {
    const matchesCategory =
      currentCategory === "Alle" ||
      (currentCategory === "Eigene"
        ? characters.some(item => item.id === character.id)
        : character.category === currentCategory);

    const searchableText = [
      character.name,
      character.category,
      character.personality,
      character.background
    ].join(" ").toLowerCase();

    return matchesCategory && searchableText.includes(query);
  });

  container.innerHTML = "";

  if (!results.length) {
    container.innerHTML = "<p>Keine Charaktere gefunden.</p>";
    return;
  }

  results.forEach(character => {
    const card = document.createElement("article");
    card.className = "character-card";

    const image = document.createElement("div");
    image.className = "character-image";

    if (character.image) {
      image.style.backgroundImage = `url("${character.image}")`;
    } else {
      image.textContent = "✦";
    }

    const info = document.createElement("div");
    info.className = "character-info";

    const name = document.createElement("h3");
    name.textContent = character.name;

    const category = document.createElement("p");
    category.textContent = character.category || "Eigener Charakter";

    const chatButton = document.createElement("button");
    chatButton.type = "button";
    chatButton.textContent = "Chat starten";
    chatButton.addEventListener("click", () => openChat(character.id));

    info.append(name, category, chatButton);
    card.append(image, info);
    container.appendChild(card);
  });
}
function renderMyCharacters() {
  const container = $("myCharacterGrid");
  if (!container) return;

  const ownCharacters = characters.filter(character =>
    !currentUser
      ? character.owner === "local"
      : character.owner === currentUser.id
  );

  container.innerHTML = "";

  if (!ownCharacters.length) {
    container.innerHTML = "<p>Du hast noch keine eigenen Charaktere.</p>";
    return;
  }

  ownCharacters.forEach(character => {
    const card = document.createElement("article");
    card.className = "character-card";

    const image = document.createElement("div");
    image.className = "character-image";

    if (character.image) {
      image.style.backgroundImage = `url("${character.image}")`;
    } else {
      image.textContent = "✦";
    }

    const info = document.createElement("div");
    info.className = "character-info";

    const name = document.createElement("h3");
    name.textContent = character.name;

    const category = document.createElement("p");
    category.textContent = character.category || "Eigener Charakter";

    const chatButton = document.createElement("button");
    chatButton.type = "button";
    chatButton.textContent = "Chat starten";
    chatButton.addEventListener("click", () => openChat(character.id));

    info.append(name, category, chatButton);
    card.append(image, info);
    container.appendChild(card);
  });
}
// NOIR SUCHE
function renderSearchResults(query = "") {
  const container = $("searchResults");
  if (!container) return;

  const search = query.trim().toLowerCase();

  const results = characters.filter(character => {
    const name = (character.name || "").toLowerCase();
    const description = (character.description || "").toLowerCase();
    const category = (character.category || "").toLowerCase();

    return !search ||
      name.includes(search) ||
      description.includes(search) ||
      category.includes(search);
  });

  if (!results.length) {
    container.innerHTML = `
      <p class="empty-state">Keine Charaktere gefunden.</p>
    `;
    return;
  }

  container.innerHTML = results.map(character => `
    <article class="character-card">
      <img
        src="${character.image || "favicon.png"}"
        alt=""
        class="character-image"
      >
      <div class="character-info">
        <h3>${escapeHTML(character.name || "Unbenannt")}</h3>
        <p>${escapeHTML(character.category || "Allgemein")}</p>
        <button class="primary-btn" data-chat-id="${escapeHTML(String(character.id))}">
          Chat starten
        </button>
      </div>
    </article>
  `).join("");

  container.querySelectorAll("[data-chat-id]").forEach(button => {
    button.addEventListener("click", () => {
      const character = characters.find(
        item => String(item.id) === button.dataset.chatId
      );
     if (character) openChat(character.id);
    });
  });
}
// 4. ANSICHTEN
function renderMyCharacters() {
  const container = $("myCharacterGrid");
  if (!container) return;

  const ownCharacters = characters.filter(character =>
    character.owner === (currentUser?.id || "local")
  );

  container.innerHTML = "";

  if (ownCharacters.length === 0) {
    container.innerHTML = "<p>Du hast noch keine eigenen Charaktere.</p>";
    return;
  }

  ownCharacters.forEach(character => {
    const card = document.createElement("article");
    card.className = "character-card";

    const image = document.createElement("div");
    image.className = "character-image";

    if (character.image) {
      image.style.backgroundImage = `url("${character.image}")`;
    } else {
      image.textContent = "✦";
    }

    const info = document.createElement("div");
    info.className = "character-info";

    const name = document.createElement("h3");
    name.textContent = character.name;

    const category = document.createElement("p");
    category.textContent = character.category || "Eigener Charakter";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Bearbeiten";
    editButton.addEventListener("click", () => {
      openCharacterEditor(character.id);
    });

    const chatButton = document.createElement("button");
    chatButton.type = "button";
    chatButton.textContent = "Chat starten";
    chatButton.addEventListener("click", () => {
      openChat(character.id);
    });

    info.append(name, category, editButton, chatButton);
    card.append(image, info);
    container.appendChild(card);
  });
}

function showView(viewName) {
  document.querySelectorAll(".view").forEach(view => {
    view.classList.remove("active");
  });

  const view = $(viewName + "View");
  if (view) view.classList.add("active");

  const bottomNav = document.querySelector(".bottom-nav");

  if (bottomNav) {
  const isChat = viewName === "chat";

bottomNav.hidden = isChat;
bottomNav.style.display = isChat ? "none" : "flex";
    bottomNav.style.setProperty(
      "display",
      viewName === "chat" ? "none" : "flex",
      "important"
    );
  }

  document.querySelectorAll(".bottom-nav button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.view === viewName + "View"
    );
  });

  if (viewName === "profile") {
    renderMyCharacters();

    const profile = $("profileContent");
    if (profile) {
      profile.innerHTML = currentUser
        ? "<p>Du bist angemeldet.</p>"
        : "<p>Du bist noch nicht angemeldet.</p>";
    }
  }
}




// 5. CHARAKTER ERSTELLEN UND BEARBEITEN
function openCharacterEditor(id = null) {
  const character = characters.find(item => item.id === id);

  $("editorTitle").textContent =
    character ? "Charakter bearbeiten" : "Charakter erstellen";

  $("editId").value = character?.id || "";
  $("charName").value = character?.name || "";
  $("charCategory").value = character?.category || "Eigene";
  $("charAge").value = character?.age || 25;
  $("charPersonality").value = character?.personality || "";
  $("charBackground").value = character?.background || "";
  $("charGreeting").value = character?.greeting || "";

  const publicCheckbox = $("charPublic");
  if (publicCheckbox) {
    publicCheckbox.checked = !!character?.isPublic;
  }

  uploadedImage = character?.image || null;

  if ($("previewAvatar")) {
    $("previewAvatar").textContent = uploadedImage ? "" : "✨";
    $("previewAvatar").style.backgroundImage = uploadedImage
      ? `url("${uploadedImage}")`
      : "";
  }

  $("deleteChar").style.display = character ? "block" : "none";

  openDialog("editorDialog");
}

function saveCharacter(event) {
  event.preventDefault();

  const id = $("editId").value || makeId();

  const character = {
    id,
    name: $("charName").value.trim(),
    category: $("charCategory").value,
    age: Number($("charAge").value) || 25,
    personality: $("charPersonality").value.trim(),
    background: $("charBackground").value.trim(),
    greeting: $("charGreeting").value.trim(),
    image: uploadedImage || "",
    isPublic: !!$("charPublic")?.checked,
    owner: currentUser?.id || "local"
  };

  if (!character.name) {
    showToast("Bitte gib deinem Charakter einen Namen.");
    return;
  }

  const index = characters.findIndex(item => item.id === id);

  if (index >= 0) {
    characters[index] = character;
  } else {
    characters.push(character);
  }

  saveAll();
  closeDialog("editorDialog");
  renderCharacters();
  renderMyCharacters();
  showToast("Charakter gespeichert.");
}

function deleteCharacter() {
  const id = $("editId").value;
  if (!id) return;

  if (!confirm("Möchtest du diesen Charakter wirklich löschen?")) return;

  characters = characters.filter(item => item.id !== id);
  delete chats[id];
  delete memories[id];
  delete chatSettings[id];

  saveAll();
  closeDialog("editorDialog");
  renderCharacters();
  renderMyCharacters();
  showToast("Charakter gelöscht.");
}


// 6. BILDER
function handleAvatarUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Bitte wähle eine Bilddatei.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    showToast("Das Bild darf maximal 2 MB groß sein.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    uploadedImage = reader.result;

    if ($("previewAvatar")) {
      $("previewAvatar").textContent = "";
      $("previewAvatar").style.backgroundImage =
        `url("${uploadedImage}")`;
    }
  };

  reader.readAsDataURL(file);
}



// 7. CHAT – mehrere getrennte Unterhaltungen

function getChatMessages(sessionId) {
  const record = chatRecords[sessionId];
  if (!record) return [];

  const key = record.messagesKey || sessionId;

  if (!Array.isArray(chats[key])) chats[key] = [];
  return chats[key];
}

// Alte Unterhaltungen übernehmen, ohne Nachrichten zu löschen
function migrateLegacyChats() {
  Object.keys(chats).forEach(key => {
    if (!Array.isArray(chats[key])) return;

    const character = getAllCharacters().find(
      item => String(item.id) === String(key)
    );

    if (!character) return;

    const alreadyMigrated = Object.values(chatRecords).some(
      record => record.legacyCharacterId === key
    );

    if (alreadyMigrated) return;

    const sessionId = "legacy_" + key;

    chatRecords[sessionId] = {
      id: sessionId,
      characterId: key,
      messagesKey: key,
      title: "Bisheriger Chat",
      updatedAt: Date.now(),
      legacyCharacterId: key,
      cloudId: null
    };
  });

  saveAll();
}

// Neuen Chat anlegen
function createChatRecord(character) {
  const sessionId = makeId();

  chatRecords[sessionId] = {
    id: sessionId,
    characterId: String(character.id),
    messagesKey: sessionId,
    title: character.name || "Neuer Chat",
    updatedAt: Date.now(),
    cloudId: null
  };

  chats[sessionId] = [];
  saveAll();

  return sessionId;
}

// Supabase-Chat für genau diese Unterhaltung erstellen
async function ensureCloudChat(sessionId) {
  if (!supabaseClient || !currentUser) {
    throw new Error("Bitte melde dich zuerst an.");
  }

  const record = chatRecords[sessionId];
  if (!record) throw new Error("Chat nicht gefunden.");

  if (record.cloudId) return record.cloudId;

  const character = getAllCharacters().find(
    item => String(item.id) === String(record.characterId)
  );

  if (!character) throw new Error("Charakter nicht gefunden.");

  const { data, error } = await supabaseClient
    .from("chats")
    .insert({
      user_id: currentUser.id,
      character_id: String(character.id),
      title: record.title || character.name || "Neuer Chat"
    })
    .select("id")
    .single();

  if (error) throw error;

  record.cloudId = data.id;
  saveAll();

  return data.id;
}

// Nachricht in genau diesem Cloud-Chat speichern
async function saveCloudMessage(sessionId, message) {
  const chatId = await ensureCloudChat(sessionId);

  const { error } = await supabaseClient
    .from("messages")
    .insert({
      chat_id: chatId,
      user_id: currentUser.id,
      role: message.role,
      content: message.content
    });

  if (error) throw error;

  const { error: updateError } = await supabaseClient
    .from("chats")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", chatId)
    .eq("user_id", currentUser.id);

  if (updateError) throw updateError;

  chatRecords[sessionId].updatedAt = Date.now();
  saveAll();
}

// Alle Cloud-Unterhaltungen laden
async function loadCloudChats() {
  if (!supabaseClient || !currentUser) return;

  const { data: cloudChats, error } = await supabaseClient
    .from("chats")
    .select("id, character_id, title, updated_at")
    .eq("user_id", currentUser.id)
    .order("updated_at", { ascending: false });

  if (error) throw error;

  for (const cloudChat of cloudChats || []) {
    const character = getAllCharacters().find(
      item => String(item.id) === String(cloudChat.character_id)
    );

    if (!character) continue;

    let sessionId = Object.keys(chatRecords).find(
      id => chatRecords[id].cloudId === cloudChat.id
    );

    if (!sessionId) {
      sessionId = "cloud_" + cloudChat.id;

      chatRecords[sessionId] = {
        id: sessionId,
        characterId: String(cloudChat.character_id),
        messagesKey: sessionId,
        title: cloudChat.title || character.name,
        updatedAt: new Date(cloudChat.updated_at).getTime(),
        cloudId: cloudChat.id
      };

      chats[sessionId] = [];
    }

    const record = chatRecords[sessionId];
    record.cloudId = cloudChat.id;
    record.title = cloudChat.title || character.name;
    record.updatedAt = new Date(cloudChat.updated_at).getTime();

    const { data: cloudMessages, error: messagesError } =
      await supabaseClient
        .from("messages")
        .select("role, content, created_at")
        .eq("chat_id", cloudChat.id)
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: true });

    if (messagesError) {
      console.error("Nachrichten konnten nicht geladen werden:", messagesError);
      continue;
    }

    chats[record.messagesKey || sessionId] =
      (cloudMessages || []).map(message => ({
        role: message.role,
        content: message.content,
        time: new Date(message.created_at).getTime()
      }));
  }

  saveAll();
  renderChatList();

  if (activeChatId && chatRecords[activeChatId]) {
    renderChatMessages();
  }
}


async function renameChat(sessionId) {
  const record = chatRecords[sessionId];
  if (!record) return;

  const newTitle = prompt("Neuer Chatname:", record.title);
  if (newTitle === null) return;

  const title = newTitle.trim();
  if (!title) {
    showToast("Bitte einen Namen eingeben.");
    return;
  }

  try {
    if (record.cloudId && supabaseClient && currentUser) {
      const { error } = await supabaseClient
        .from("chats")
        .update({ title })
        .eq("id", record.cloudId)
        .eq("user_id", currentUser.id);

      if (error) throw error;
    }

    record.title = title;
    record.updatedAt = Date.now();
    saveAll();
    renderChatList();
    showToast("Chat umbenannt.");
  } catch (error) {
    console.error(error);
    showToast("Umbenennen fehlgeschlagen.");
  }
}

async function deleteChatSession(sessionId) {
  const record = chatRecords[sessionId];
  if (!record) return;

  if (!confirm("Diesen Chat wirklich löschen?")) return;

  try {
    if (record.cloudId && supabaseClient && currentUser) {
      const { error } = await supabaseClient
        .from("chats")
        .delete()
        .eq("id", record.cloudId)
        .eq("user_id", currentUser.id);

      if (error) throw error;
    }

    delete chats[record.messagesKey || sessionId];
    delete chatRecords[sessionId];

    if (activeChatId === sessionId) {
      activeChatId = null;
      activeCharacter = null;
      showView("chats");
    }

    saveAll();
    renderChatList();
    showToast("Chat gelöscht.");
  } catch (error) {
    console.error(error);
    showToast("Löschen fehlgeschlagen.");
  }
}

function renderChatList() {
  const container = $("chatList");
  if (!container) return;

  container.innerHTML = "";

  const sessions = Object.values(chatRecords)
    .filter(record =>
      getAllCharacters().some(character =>
        String(character.id) === String(record.characterId)
      )
    )
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (!sessions.length) {
    container.innerHTML =
      '<p class="empty-state">Noch keine Chats vorhanden.</p>';
    return;
  }

  sessions.forEach(record => {
    const character = getAllCharacters().find(
      item => String(item.id) === String(record.characterId)
    );
    if (!character) return;

    const messages = getChatMessages(record.id);
    const lastMessage = messages[messages.length - 1];

    const item = document.createElement("article");
    item.className = "chat-list-item";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "chat-list-open";

    const avatar = document.createElement("span");
    avatar.className = "chat-list-avatar";
    avatar.textContent = character.image ? "" : "✦";

    if (character.image) {
      avatar.style.backgroundImage = `url("${character.image}")`;
    }

    const details = document.createElement("span");
    details.className = "chat-list-details";

    const name = document.createElement("strong");
    name.textContent = record.title || character.name;

    const preview = document.createElement("small");
    preview.textContent = lastMessage
      ? (lastMessage.role === "user" ? "Du: " : "") +
        String(lastMessage.content || "").slice(0, 100)
      : "Noch keine Nachrichten";

    details.append(name, preview);
    openButton.append(avatar, details);

    openButton.addEventListener("click", () => {
      openChatSession(record.id);
    });

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.textContent = "Umbenennen";
    renameButton.addEventListener("click", () => {
      renameChat(record.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Löschen";
    deleteButton.addEventListener("click", () => {
      deleteChatSession(record.id);
    });

    item.append(openButton, renameButton, deleteButton);
    container.appendChild(item);
  });
}

function openChatSession(sessionId) {
  const record = chatRecords[sessionId];
  if (!record) {
    showToast("Diese Unterhaltung wurde nicht gefunden.");
    return;
  }

  const character = getAllCharacters().find(
    item => String(item.id) === String(record.characterId)
  );

  if (!character) {
    showToast("Der zugehörige Charakter wurde nicht gefunden.");
    return;
  }

  activeChatId = sessionId;
  activeCharacter = character;

  $("chatName").textContent = character.name;
  $("chatAvatar").textContent = character.image ? "" : "✦";
  $("chatAvatar").style.backgroundImage = character.image
    ? `url("${character.image}")`
    : "";

  renderChatMessages();
  showView("chat");
}

// Über den Charakter immer eine neue Unterhaltung starten
function openChat(characterId) {
  const character = getAllCharacters().find(
    item => String(item.id) === String(characterId)
  );

  if (!character) {
    showToast("Charakter nicht gefunden.");
    return;
  }

  const sessionId = createChatRecord(character);
  openChatSession(sessionId);
  renderChatList();
}

// Nachrichten anzeigen
function renderChatMessages() {
  const container = $("chatMessages");
  if (!container || !activeCharacter || !activeChatId) return;

  const messages = getChatMessages(activeChatId);
  container.innerHTML = "";

  if (!messages.length) {
    const welcome = document.createElement("div");
    welcome.className = "message assistant";
    welcome.textContent =
      activeCharacter.greeting || "Hallo! Schön, dass du da bist.";
    container.appendChild(welcome);
  } else {
    messages.forEach(message => {
      const bubble = document.createElement("div");
      bubble.className =
        "message " +
        (message.role === "user" ? "user" : "assistant");
      bubble.textContent = message.content;
      container.appendChild(bubble);
    });
  }

  container.scrollTop = container.scrollHeight;
}

// Einstellungen des jeweiligen Charakters
function getCharacterPreferences(id) {
  return {
    ...settings,
    ...(chatSettings[id] || {})
  };
}

function buildSystemPrompt(character) {
  const prefs = getCharacterPreferences(character.id);

  return `
Du bist ${character.name}, ein fiktiver Charakter in NOIR AI.

Persönlichkeit:
${character.personality || "Freundlich und aufmerksam."}

Hintergrund:
${character.background || "Keine weiteren Angaben."}

Gedächtnis:
${memories[character.id] || "Noch keine gespeicherten Informationen."}

Antworte auf Deutsch, sofern die Unterhaltung keine andere Sprache verlangt.
Bleibe in deiner Rolle und reagiere natürlich und einfühlsam.
Erfinde keine realen persönlichen Daten.
Stil: ${prefs.style}.
Antwortlänge: ${prefs.responseLength}.
Story-Modus: ${prefs.storyMode ? "Aktiv" : "Aus"}.
`;
}

// KI-Verbindung über Supabase Edge Function
async function noirAI(messages, temperature = 0.85) {
  if (!supabaseClient) {
    throw new Error("Supabase ist nicht verbunden. Bitte überprüfe deine Konfiguration.");
  }

  if (!currentUser) {
    throw new Error("Bitte melde dich zuerst an.");
  }

  const { data, error } = await supabaseClient.functions.invoke(
    "noir-chat",
    {
      body: {
        messages,
        temperature: Math.min(1, Math.max(0, Number(temperature)))
      }
    }
  );

  if (error) {
  console.error("NOIR Server:", error);

  let details = "";

  try {
    if (error.context) {
      const response = await error.context.json();
      console.error("NOIR Server-Details:", response);
      details = response.error || response.message || JSON.stringify(response);
    }
  } catch (readError) {
    console.error("Fehlerdetails konnten nicht gelesen werden:", readError);
  }

  throw new Error(
    details || "Die Verbindung zur KI ist fehlgeschlagen. Siehe Konsole."
  );
}

  if (data?.error) throw new Error(data.error);
  if (!data?.answer) throw new Error("Die KI hat keine Antwort zurückgegeben.");

  return data.answer;
}

// Nachricht senden und Antwort speichern
async function sendMessage(event) {
  event.preventDefault();

  if (isSending || !activeCharacter || !activeChatId) return;

  const input = $("messageInput");
  const content = input.value.trim();

  if (!content) return;

  if (!currentUser) {
    showToast("Bitte melde dich an, um mit NOIR AI zu chatten.");
    openDialog("authDialog");
    return;
  }

  const character = activeCharacter;
  const sessionId = activeChatId;
  const messages = getChatMessages(sessionId);

  const userMessage = {
    role: "user",
    content,
    time: Date.now()
  };

  messages.push(userMessage);

  const record = chatRecords[sessionId];
  record.updatedAt = Date.now();

  input.value = "";
  saveAll();
  renderChatMessages();
  renderChatList();

  isSending = true;
  $("sendBtn").disabled = true;
  $("sendBtn").textContent = "…";

  const typing = document.createElement("div");
  typing.className = "message assistant typing";
  typing.textContent = "NOIR schreibt …";
  $("chatMessages").appendChild(typing);

  try {
    await saveCloudMessage(sessionId, userMessage);

    const prefs = getCharacterPreferences(character.id);

    const apiMessages = [
      { role: "system", content: buildSystemPrompt(character) },
      ...messages.slice(-30).map(message => ({
        role: message.role,
        content: message.content
      }))
    ];

    const answer = await noirAI(
      apiMessages,
      Number(prefs.creativity) / 100
    );

    const assistantMessage = {
      role: "assistant",
      content: answer,
      time: Date.now()
    };

    messages.push(assistantMessage);
    record.updatedAt = Date.now();

    await saveCloudMessage(sessionId, assistantMessage);

    saveAll();
    renderChatList();

  } catch (error) {
    console.error("NOIR Chat-Fehler:", error);
    showToast(error.message || "Ein Fehler ist aufgetreten.");
  } finally {
    isSending = false;
    $("sendBtn").disabled = false;
    $("sendBtn").textContent = "➤";
    renderChatMessages();
    renderChatList();
  }
}

// Alte lokale Chats übernehmen
migrateLegacyChats();

// 8. CHAT-EINSTELLUNGEN
function renderChatSettings() {
  if (!activeCharacter) return;

  const prefs = getCharacterPreferences(activeCharacter.id);
  const container = $("chatSettingsContent");
  if (!container) return;

  container.innerHTML = `
    <label>
      Kreativität: <strong id="creativityValue">${prefs.creativity}</strong>%
      <input id="creativityRange" type="range" min="0" max="100"
        value="${prefs.creativity}">
    </label>

    <label>
      Antwortlänge
      <select id="responseLength">
        <option value="kurz">Kurz</option>
        <option value="normal">Normal</option>
        <option value="lang">Lang</option>
      </select>
    </label>

    <label>
      Antwortstil
      <select id="responseStyle">
        <option>Natürlich</option>
        <option>Emotional</option>
        <option>Ausführlich</option>
        <option>Humorvoll</option>
        <option>Poetisch</option>
      </select>
    </label>

    <label>
      <input id="storyMode" type="checkbox">
      Story-Modus aktivieren
    </label>

    <h3>Charakter-Gedächtnis</h3>
    <textarea id="chatMemory" rows="5"
      placeholder="Wichtige Informationen für spätere Gespräche ..."></textarea>

    <button type="button" id="saveChatSettings">Einstellungen speichern</button>
  `;

  $("responseLength").value = prefs.responseLength;
  $("responseStyle").value = prefs.style;
  $("storyMode").checked = !!prefs.storyMode;
  $("chatMemory").value = memories[activeCharacter.id] || "";

  $("creativityRange").addEventListener("input", event => {
    $("creativityValue").textContent = event.target.value;
  });

  $("saveChatSettings").addEventListener("click", () => {
    chatSettings[activeCharacter.id] = {
      creativity: Number($("creativityRange").value),
      responseLength: $("responseLength").value,
      style: $("responseStyle").value,
      storyMode: $("storyMode").checked
    };

    memories[activeCharacter.id] = $("chatMemory").value;

    saveAll();
    closeDialog("chatSettingsDialog");
    showToast("Chat-Einstellungen gespeichert.");
  });
}


// 9. ALLGEMEINE EINSTELLUNGEN
function renderGeneralSettings() {
  const container = $("generalSettings");
  if (!container) return;

  container.innerHTML = `
    <h3>Standard-Einstellungen</h3>

    <label>
      Standard-Kreativität: ${settings.creativity}%
      <input id="defaultCreativity" type="range"
        min="0" max="100" value="${settings.creativity}">
    </label>

    <label>
      Standard-Antwortlänge
      <select id="defaultLength">
        <option value="kurz">Kurz</option>
        <option value="normal">Normal</option>
        <option value="lang">Lang</option>
      </select>
    </label>

    <label>
      Standard-Stil
      <select id="defaultStyle">
        <option>Natürlich</option>
        <option>Emotional</option>
        <option>Ausführlich</option>
        <option>Humorvoll</option>
        <option>Poetisch</option>
      </select>
    </label>

    <button type="button" id="saveGeneralSettings">Speichern</button>
  `;

  $("defaultLength").value = settings.responseLength;
  $("defaultStyle").value = settings.style;

  $("saveGeneralSettings").onclick = () => {
    settings.creativity = Number($("defaultCreativity").value);
    settings.responseLength = $("defaultLength").value;
    settings.style = $("defaultStyle").value;

    saveAll();
    closeDialog("settingsDialog");
    showToast("Einstellungen gespeichert.");
  };
}


// 10. ADMIN-STATUS
async function checkAdmin() {
  isAdmin = false;

  if (!supabaseClient || !currentUser) return;

  try {
    const { data, error } = await supabaseClient
      .from("noir_admins")
      .select("user_id")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (!error && data) isAdmin = true;
  } catch (error) {
    console.warn("Admin-Prüfung fehlgeschlagen:", error);
  }

  renderAdminSettings();
}

function renderAdminSettings() {
  const container = $("adminSettings");
  if (!container) return;

  container.innerHTML = "";

  if (!isAdmin) return;

  const heading = document.createElement("h3");
  heading.textContent = "NOIR Administration";

  const info = document.createElement("p");
  info.textContent = "Du bist als Administrator angemeldet. Die zentrale KI-Verbindung wird sicher über den NOIR-Server verwaltet.";

  container.append(heading, info);
}


// 11. ANMELDUNG
async function signIn() {
  if (!supabaseClient) {
    showToast("Supabase ist nicht eingerichtet.");
    return;
  }

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;

  if (!email || !password) {
    showToast("Bitte E-Mail und Passwort eingeben.");
    return;
  }

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    showToast(error.message);
    return;
  }

  showToast("Du bist angemeldet.");
  closeDialog("authDialog");
}

async function signUp() {
  if (!supabaseClient) return;

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;

  if (!email || password.length < 6) {
    showToast("Bitte E-Mail und ein Passwort mit mindestens 6 Zeichen eingeben.");
    return;
  }

  const { error } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (error) {
    showToast(error.message);
    return;
  }

  showToast("Registrierung gestartet. Prüfe gegebenenfalls deine E-Mails.");
}

async function signInGoogle() {
  if (!supabaseClient) return;

  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.href
    }
  });

  if (error) showToast(error.message);
}

async function signOut() {
  if (!supabaseClient) return;

  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showToast(error.message);
    return;
  }

  showToast("Du wurdest abgemeldet.");
}

function updateAccountUI() {
  const button = $("accountBtn");
  if (!button) return;

  button.title = currentUser
    ? "Angemeldet: " + currentUser.email
    : "Anmelden";
}

async function initAuth() {
  if (!supabaseClient) {
    showToast("Supabase konnte nicht geladen werden.");
    return;
  }

  const { data } = await supabaseClient.auth.getSession();
  currentUser = data.session?.user || null;

  updateAccountUI();
  await checkAdmin();

  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session?.user || null;
    updateAccountUI();
    await checkAdmin();
  });
}


// 12. EVENTS
function bindEvents() {
  $("homeLogo")?.addEventListener("click", event => {
    event.preventDefault();
    showView("home");
  });
$("newChatBtn")?.addEventListener("click", () => {
  showView("home");
  showToast("Wähle einen Charakter aus, um einen neuen Chat zu starten.");
});
    $("homeTab")?.addEventListener("click", () => showView("home"));

  $("searchTab")?.addEventListener("click", () => {
    renderSearchResults($("globalSearchInput")?.value || "");
    showView("search");
  });
   
$("globalSearchInput")?.addEventListener("input", (event) => {
  renderSearchResults(event.target.value);
});
   
  $("createTab")?.addEventListener("click", () => {
    openCharacterEditor();
  });

  $("createPageBtn")?.addEventListener("click", () => {
    openCharacterEditor();
  });

  $("chatsTab")?.addEventListener("click", () => {
    renderChatList();
    showView("chats");
  });

  $("profileTab")?.addEventListener("click", () => {
    renderMyCharacters();
    showView("profile");
  });

  $("accountBtn")?.addEventListener("click", () => {
    updateAccountUI();
    openDialog("authDialog");
  });

  $("settingsBtn")?.addEventListener("click", () => {
    renderGeneralSettings();
    openDialog("settingsDialog");
  });

  $("createCharBtn")?.addEventListener("click", () => {
    openCharacterEditor();
  });

  $("editorForm")?.addEventListener("submit", saveCharacter);
  $("deleteChar")?.addEventListener("click", deleteCharacter);

  document.querySelectorAll(".closeEditor").forEach(button => {
    button.addEventListener("click", () => closeDialog("editorDialog"));
  });

  $("avatarUpload")?.addEventListener("change", handleAvatarUpload);

  $("searchInput")?.addEventListener("input", renderCharacters);

  $("categoryList")?.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    currentCategory = button.dataset.category;

    document.querySelectorAll(".category").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    renderCharacters();
  });

  $("chatForm")?.addEventListener("submit", sendMessage);

  $("backHomeBtn")?.addEventListener("click", () => {
    showView("home");
  });

  $("chatSettingsBtn")?.addEventListener("click", () => {
    renderChatSettings();
    openDialog("chatSettingsDialog");
  });

  $("signInBtn")?.addEventListener("click", signIn);
  $("signUpBtn")?.addEventListener("click", signUp);
  $("googleSignInBtn")?.addEventListener("click", signInGoogle);
  $("signOutBtn")?.addEventListener("click", signOut);

  $("closeAuthBtn")?.addEventListener("click", () => {
    closeDialog("authDialog");
  });

  document.querySelectorAll(".close").forEach(button => {
    button.addEventListener("click", () => {
      const dialog = button.closest("dialog");
      if (dialog) dialog.close();
    });
  });
}


// 13. START
async function initNOIR() {
  bindEvents();
  renderCharacters();
  renderMyCharacters();
  renderGeneralSettings();

  await initAuth();
if (currentUser) {
  try {
    await loadCloudChats();
  } catch (error) {
    console.error("Cloud-Chats konnten nicht geladen werden:", error);
  }
}

renderChatList();
  console.log("NOIR AI erfolgreich initialisiert.");
}

document.addEventListener("DOMContentLoaded", initNOIR);
