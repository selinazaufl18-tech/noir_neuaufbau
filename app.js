
/* =====================================================
   NOIR AI – HAUPTPROGRAMM
   Version 3.0 – stabilisierte Grundversion
   Supabase Auth + Groq KI + Chats + Charaktere
   ===================================================== */

/* 1. SUPABASE */

const SUPABASE_URL = "https://ywkurhuuhgvguvfgkvac.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_pzppr8jGPamtpDvGQ4fxtA_MD14SdLH";

const supabaseClient = window.supabase?.createClient
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;


/* 2. SPEICHER */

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
let activeChatId = null;
let uploadedImage = null;
let isSending = false;
let isAdmin = false;
let currentCategory = "Alle";

const $ = id => document.getElementById(id);

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    console.warn("Speicherfehler:", key, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Speichern fehlgeschlagen:", error);
    showToast("Speicher voll oder nicht verfügbar.");
  }
}

let characters = readStorage(STORAGE.characters, []);
let chats = readStorage(STORAGE.chats, {});
let chatRecords = readStorage(STORAGE.chatRecords, {});
let settings = {
  ...defaultSettings,
  ...readStorage(STORAGE.settings, {})
};
let memories = readStorage(STORAGE.memories, {});
let chatSettings = readStorage(STORAGE.chatSettings, {});

function saveAll() {
  writeStorage(STORAGE.characters, characters);
  writeStorage(STORAGE.chats, chats);
  writeStorage(STORAGE.chatRecords, chatRecords);
  writeStorage(STORAGE.settings, settings);
  writeStorage(STORAGE.memories, memories);
  writeStorage(STORAGE.chatSettings, chatSettings);
}

function makeId() {
  return "noir_" + Date.now() + "_" +
    Math.random().toString(36).slice(2, 8);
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
  if (!toast) {
    console.log(message);
    return;
  }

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


/* 3. STARTER-CHARAKTERE */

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

function findCharacter(id) {
  return getAllCharacters().find(
    character => String(character.id) === String(id)
  );
}


/* 4. CHARAKTERKARTEN */

function createCharacterCard(character, options = {}) {
  const card = document.createElement("article");
  card.className = "character-card";

  const image = document.createElement("div");
  image.className = "character-image";

  if (character.image) {
    image.style.backgroundImage = `url("${character.image}")`;
    image.style.backgroundSize = "cover";
    image.style.backgroundPosition = "center";
  } else {
    image.textContent = "✦";
  }

  const info = document.createElement("div");
  info.className = "character-info";

  const name = document.createElement("h3");
  name.textContent = character.name || "Unbenannt";

  const category = document.createElement("p");
  category.textContent = character.category || "Eigener Charakter";

  info.append(name, category);

  if (options.edit) {
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Bearbeiten";
    editButton.addEventListener("click", () => {
      openCharacterEditor(character.id);
    });
    info.appendChild(editButton);
  }

  const chatButton = document.createElement("button");
  chatButton.type = "button";
  chatButton.textContent = "Chat starten";
  chatButton.addEventListener("click", () => openChat(character.id));

  info.appendChild(chatButton);
  card.append(image, info);

  return card;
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

    const searchable = [
      character.name,
      character.category,
      character.personality,
      character.background
    ].join(" ").toLowerCase();

    return matchesCategory && searchable.includes(query);
  });

  container.replaceChildren();

  if (!results.length) {
    container.innerHTML = '<p class="empty-state">Keine Charaktere gefunden.</p>';
    return;
  }

  results.forEach(character => {
    container.appendChild(createCharacterCard(character));
  });
}

function renderSearchResults(query = "") {
  const container = $("searchResults");
  if (!container) return;

  const search = query.trim().toLowerCase();

  const results = getAllCharacters().filter(character => {
    const searchable = [
      character.name,
      character.category,
      character.personality,
      character.background
    ].join(" ").toLowerCase();

    return searchable.includes(search);
  });

  container.replaceChildren();

  if (!results.length) {
    container.innerHTML = '<p class="empty-state">Keine Charaktere gefunden.</p>';
    return;
  }

  results.forEach(character => {
    container.appendChild(createCharacterCard(character));
  });
}

function renderMyCharacters() {
  const container = $("myCharacterGrid");
  if (!container) return;

  const ownerId = currentUser?.id || "local";

  const ownCharacters = characters.filter(character =>
    character.owner === ownerId ||
    (!currentUser && character.owner === "local")
  );

  container.replaceChildren();

  if (!ownCharacters.length) {
    container.innerHTML =
      '<p class="empty-state">Du hast noch keine eigenen Charaktere.</p>';
    return;
  }

  ownCharacters.forEach(character => {
    container.appendChild(
      createCharacterCard(character, { edit: true })
    );
  });
}


/* 5. ANSICHTEN */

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

  if (viewName === "chats") renderChatList();
  if (viewName === "home") renderCharacters();
}


/* 6. CHARAKTER ERSTELLEN UND BEARBEITEN */

function openCharacterEditor(id = null) {
  const character = id ? characters.find(item => item.id === id) : null;

  if (id && !character) {
    showToast("Charakter nicht gefunden.");
    return;
  }

  const fields = {
    editorTitle: character ? "Charakter bearbeiten" : "Charakter erstellen",
    editId: character?.id || "",
    charName: character?.name || "",
    charCategory: character?.category || "Eigene",
    charAge: character?.age || 25,
    charPersonality: character?.personality || "",
    charBackground: character?.background || "",
    charGreeting: character?.greeting || ""
  };

  Object.entries(fields).forEach(([id, value]) => {
    const element = $(id);
    if (element) {
      if (id === "editorTitle") element.textContent = value;
      else element.value = value;
    }
  });

  const publicCheckbox = $("charPublic");
  if (publicCheckbox) {
    publicCheckbox.checked = !!character?.isPublic;
  }

  uploadedImage = character?.image || null;

  const preview = $("previewAvatar");
  if (preview) {
    preview.textContent = uploadedImage ? "" : "✨";
    preview.style.backgroundImage = uploadedImage
      ? `url("${uploadedImage}")`
      : "";
  }

  const deleteButton = $("deleteChar");
  if (deleteButton) {
    deleteButton.style.display = character ? "block" : "none";
  }

  openDialog("editorDialog");
}

function saveCharacter(event) {
  event.preventDefault();

  const name = $("charName")?.value.trim() || "";

  if (!name) {
    showToast("Bitte gib deinem Charakter einen Namen.");
    return;
  }

  const id = $("editId")?.value || makeId();
  const existing = characters.find(item => item.id === id);

  const character = {
    id,
    name,
    category: $("charCategory")?.value || "Eigene",
    age: Number($("charAge")?.value) || 25,
    personality: $("charPersonality")?.value.trim() || "",
    background: $("charBackground")?.value.trim() || "",
    greeting: $("charGreeting")?.value.trim() || "",
    image: uploadedImage || "",
    isPublic: !!$("charPublic")?.checked,
    owner: existing?.owner || currentUser?.id || "local"
  };

  const index = characters.findIndex(item => item.id === id);

  if (index >= 0) characters[index] = character;
  else characters.push(character);

  saveAll();
  closeDialog("editorDialog");
  renderCharacters();
  renderMyCharacters();
  renderSearchResults($("globalSearchInput")?.value || "");
  showToast("Charakter gespeichert.");
}

function deleteCharacter() {
  const id = $("editId")?.value;
  if (!id) return;

  if (!confirm("Möchtest du diesen Charakter wirklich löschen?")) return;

  characters = characters.filter(item => String(item.id) !== String(id));

  delete chats[id];
  delete memories[id];
  delete chatSettings[id];

  Object.keys(chatRecords).forEach(sessionId => {
    if (String(chatRecords[sessionId].characterId) === String(id)) {
      delete chats[chatRecords[sessionId].messagesKey || sessionId];
      delete chatRecords[sessionId];
    }
  });

  if (activeCharacter?.id === id) {
    activeCharacter = null;
    activeChatId = null;
    showView("home");
  }

  saveAll();
  closeDialog("editorDialog");
  renderCharacters();
  renderMyCharacters();
  renderChatList();
  showToast("Charakter gelöscht.");
}


/* 7. BILDER */

function handleAvatarUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Bitte wähle eine Bilddatei.");
    event.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    showToast("Das Bild darf maximal 2 MB groß sein.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    uploadedImage = reader.result;

    const preview = $("previewAvatar");
    if (preview) {
      preview.textContent = "";
      preview.style.backgroundImage = `url("${uploadedImage}")`;
      preview.style.backgroundSize = "cover";
      preview.style.backgroundPosition = "center";
    }
  };

  reader.onerror = () => showToast("Bild konnte nicht geladen werden.");
  reader.readAsDataURL(file);
}


/* 8. CHAT-VERWALTUNG */

function getChatMessages(sessionId) {
  const record = chatRecords[sessionId];
  if (!record) return [];

  const key = record.messagesKey || sessionId;

  if (!Array.isArray(chats[key])) chats[key] = [];
  return chats[key];
}

function migrateLegacyChats() {
  Object.keys(chats).forEach(key => {
    if (!Array.isArray(chats[key])) return;

    const character = findCharacter(key);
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


/* 9. SUPABASE CHAT-SPEICHERUNG */

async function ensureCloudChat(sessionId) {
  if (!supabaseClient || !currentUser) {
    throw new Error("Bitte melde dich zuerst an.");
  }

  const record = chatRecords[sessionId];
  if (!record) throw new Error("Chat nicht gefunden.");

  if (record.cloudId) return record.cloudId;

  const character = findCharacter(record.characterId);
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

async function loadCloudChats() {
  if (!supabaseClient || !currentUser) return;

  const { data: cloudChats, error } = await supabaseClient
    .from("chats")
    .select("id, character_id, title, updated_at")
    .eq("user_id", currentUser.id)
    .order("updated_at", { ascending: false });

  if (error) throw error;

  for (const cloudChat of cloudChats || []) {
    const character = findCharacter(cloudChat.character_id);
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

  if (activeChatId) renderChatMessages();
}


/* 10. CHATS UMBENENNEN UND LÖSCHEN */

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

  container.replaceChildren();

  const sessions = Object.values(chatRecords)
    .filter(record => findCharacter(record.characterId))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (!sessions.length) {
    container.innerHTML =
      '<p class="empty-state">Noch keine Chats vorhanden.</p>';
    return;
  }

  sessions.forEach(record => {
    const character = findCharacter(record.characterId);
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
    openButton.addEventListener("click", () => openChatSession(record.id));

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.textContent = "Umbenennen";
    renameButton.addEventListener("click", () => renameChat(record.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Löschen";
    deleteButton.addEventListener("click", () => deleteChatSession(record.id));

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

  const character = findCharacter(record.characterId);
  if (!character) {
    showToast("Der zugehörige Charakter wurde nicht gefunden.");
    return;
  }

  activeChatId = sessionId;
  activeCharacter = character;

  if ($("chatName")) $("chatName").textContent = character.name;

  if ($("chatAvatar")) {
    $("chatAvatar").textContent = character.image ? "" : "✦";
    $("chatAvatar").style.backgroundImage = character.image
      ? `url("${character.image}")`
      : "";
  }

  renderChatMessages();
  showView("chat");
}

function openChat(characterId) {
  const character = findCharacter(characterId);

  if (!character) {
    showToast("Charakter nicht gefunden.");
    return;
  }

  const sessionId = createChatRecord(character);
  openChatSession(sessionId);
  renderChatList();
}


/* 11. NACHRICHTEN ANZEIGEN */

function renderChatMessages() {
  const container = $("chatMessages");
  if (!container || !activeCharacter || !activeChatId) return;

  const messages = getChatMessages(activeChatId);
  container.replaceChildren();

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
        "message " + (message.role === "user" ? "user" : "assistant");
      bubble.textContent = message.content;
      container.appendChild(bubble);
    });
  }

  container.scrollTop = container.scrollHeight;
}


/* 12. CHAT-EINSTELLUNGEN UND GEDÄCHTNIS */

function getCharacterPreferences(id) {
  return {
    ...settings,
    ...(chatSettings[id] || {})
  };
}

function buildSystemPrompt(character) {
  const prefs = getCharacterPreferences(character.id);

  const lengthInstructions = {
    kurz: "Antworte kurz und knapp.",
    normal: "Antworte mit einer natürlichen mittleren Länge.",
    lang: "Antworte ausführlich und mit vielen Details."
  };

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
Schreibstil: ${prefs.style || "Natürlich"}.
${lengthInstructions[prefs.responseLength] || lengthInstructions.normal}
Kreativität: ${prefs.creativity}%.
Geschichtenmodus: ${prefs.storyMode ? "Aktiv. Erzähle Szenen lebendig und atmosphärisch." : "Aus."}
`;
}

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
      Geschichtenmodus AN/AUS
    </label>

    <h3>Charakter-Gedächtnis</h3>
    <textarea id="chatMemory" rows="5"
      placeholder="Wichtige Informationen für spätere Gespräche ..."></textarea>

    <button type="button" id="saveChatSettings">Einstellungen speichern</button>
  `;

  $("responseLength").value = prefs.responseLength || "normal";
  $("responseStyle").value = prefs.style || "Natürlich";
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


/* 13. ALLGEMEINE EINSTELLUNGEN */

function renderGeneralSettings() {
  const container = $("generalSettings");
  if (!container) return;

  container.innerHTML = `
    <h3>Standard-Einstellungen</h3>

    <label>
      Standard-Kreativität: <span id="defaultCreativityValue">${settings.creativity}</span>%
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

  $("defaultCreativity").addEventListener("input", event => {
    $("defaultCreativityValue").textContent = event.target.value;
  });

  $("saveGeneralSettings").onclick = () => {
    settings.creativity = Number($("defaultCreativity").value);
    settings.responseLength = $("defaultLength").value;
    settings.style = $("defaultStyle").value;

    saveAll();
    closeDialog("settingsDialog");
    showToast("Einstellungen gespeichert.");
  };
}


/* 14. KI-VERBINDUNG */

async function noirAI(messages, temperature = 0.85) {
  if (!supabaseClient) {
    throw new Error("Supabase ist nicht verbunden.");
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
        details = response.error || response.message || "";
      }
    } catch (readError) {
      console.error("Fehlerdetails konnten nicht gelesen werden:", readError);
    }

    throw new Error(
      details || "Die Verbindung zur KI ist fehlgeschlagen."
    );
  }

  if (data?.error) throw new Error(data.error);
  if (!data?.answer) {
    throw new Error("Die KI hat keine Antwort zurückgegeben.");
  }

  return data.answer;
}


/* 15. NACHRICHT SENDEN */

async function sendMessage(event) {
  event.preventDefault();

  if (isSending || !activeCharacter || !activeChatId) return;

  const input = $("messageInput");
  const sendButton = $("sendBtn");

  if (!input || !sendButton) {
    showToast("Chat-Eingabefeld wurde nicht gefunden.");
    return;
  }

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
  sendButton.disabled = true;
  sendButton.textContent = "…";

  const typing = document.createElement("div");
  typing.className = "message assistant typing";
  typing.textContent = "NOIR schreibt …";
  $("chatMessages")?.appendChild(typing);

  try {
    const prefs = getCharacterPreferences(character.id);

    const apiMessages = [
      { role: "system", content: buildSystemPrompt(character) },
      ...messages.slice(-30).map(message => ({
        role: message.role,
        content: message.content
      }))
    ];

    // KI zuerst aufrufen. Ein Speicherfehler soll den KI-Aufruf
    // nicht verhindern.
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
    saveAll();

    // Cloud-Speicherung getrennt behandeln.
    try {
      await saveCloudMessage(sessionId, userMessage);
      await saveCloudMessage(sessionId, assistantMessage);
    } catch (cloudError) {
      console.error("Cloud-Speicherung fehlgeschlagen:", cloudError);
      showToast("Antwort erhalten. Cloud-Speicherung fehlgeschlagen.");
    }

  } catch (error) {
    console.error("NOIR Chat-Fehler:", error);

    // Fehlgeschlagene Anfrage aus dem lokalen Verlauf entfernen.
    const lastIndex = messages.lastIndexOf(userMessage);
    if (lastIndex >= 0) messages.splice(lastIndex, 1);

    saveAll();
    showToast(error.message || "Ein Fehler ist aufgetreten.");
  } finally {
    isSending = false;
    sendButton.disabled = false;
    sendButton.textContent = "➤";

    renderChatMessages();
    renderChatList();
  }
}


/* 16. ADMIN */

async function checkAdmin() {
  isAdmin = false;

  if (!supabaseClient || !currentUser) {
    renderAdminSettings();
    return;
  }

  try {
    const { data, error } = await supabaseClient
      .from("noir_admins")
      .select("user_id")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (error) {
      console.warn("Admin-Prüfung:", error.message);
    } else {
      isAdmin = !!data;
    }
  } catch (error) {
    console.warn("Admin-Prüfung fehlgeschlagen:", error);
  }

  renderAdminSettings();
}

function renderAdminSettings() {
  const container = $("adminSettings");
  if (!container) return;

  container.replaceChildren();

  if (!isAdmin) return;

  const heading = document.createElement("h3");
  heading.textContent = "NOIR Administration";

  const info = document.createElement("p");
  info.textContent =
    "Du bist als Administrator angemeldet.";

  container.append(heading, info);
}


/* 17. ANMELDUNG UND REGISTRIERUNG */

async function signIn() {
  if (!supabaseClient) {
    showToast("Supabase ist nicht eingerichtet.");
    return;
  }

  const email = $("authEmail")?.value.trim();
  const password = $("authPassword")?.value;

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

  const email = $("authEmail")?.value.trim();
  const password = $("authPassword")?.value;

  if (!email || !password || password.length < 6) {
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

  button.setAttribute(
    "aria-label",
    currentUser ? "Konto – angemeldet" : "Anmelden"
  );
}

async function initAuth() {
  if (!supabaseClient) {
    console.error("Supabase SDK oder Konfiguration fehlt.");
    showToast("Supabase konnte nicht geladen werden.");
    return;
  }

  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session konnte nicht geladen werden:", error);
  }

  currentUser = data?.session?.user || null;
  updateAccountUI();
  await checkAdmin();

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    updateAccountUI();

    // Nach dem Auth-Event keine langen Aufgaben direkt
    // innerhalb des Auth-Callbacks ausführen.
    setTimeout(async () => {
      await checkAdmin();

      if (currentUser) {
        try {
          await loadCloudChats();
        } catch (error) {
          console.error("Cloud-Chats:", error);
        }
      }

      renderChatList();
      renderMyCharacters();
    }, 0);
  });
}


/* 18. EVENTS */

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

  $("globalSearchInput")?.addEventListener("input", event => {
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
      button.closest("dialog")?.close();
    });
  });
}


/* 19. APP STARTEN */

async function initNOIR() {
  try {
    migrateLegacyChats();

    bindEvents();
    renderCharacters();
    renderMyCharacters();
    renderGeneralSettings();
    renderChatList();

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
  } catch (error) {
    console.error("NOIR Startfehler:", error);
    showToast("NOIR konnte nicht vollständig gestartet werden.");
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initNOIR, { once: true });
} else {
  initNOIR();
}
