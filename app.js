/* ---------- NOIR START-DIAGNOSE ---------- */
(function installNoirBootDiagnostics() {
  function showBootProblem(message) {
    try {
      let panel = document.getElementById("noirBootProblem");
      if (!panel) {
        panel = document.createElement("section");
        panel.id = "noirBootProblem";
        panel.style.cssText = "position:fixed;z-index:2147483647;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;padding:28px;background:#09070f;color:#f7f2ff;font:15px/1.6 system-ui;text-align:center";
        const heading = document.createElement("h1");
        heading.textContent = "NOIR AI konnte nicht starten";
        heading.style.cssText = "margin:0;color:#d6bdff;font-size:25px";
        const detail = document.createElement("p");
        detail.id = "noirBootProblemDetail";
        detail.style.cssText = "max-width:680px;margin:0;color:#c9bdd8;overflow-wrap:anywhere";
        const hint = document.createElement("p");
        hint.textContent = "Bitte sende einen Screenshot dieser Meldung. Du musst dafür keine Entwicklertools öffnen.";
        hint.style.cssText = "max-width:620px;color:#a69bb7";
        const button = document.createElement("button");
        button.textContent = "NOIR neu laden";
        button.style.cssText = "padding:13px 22px;border:0;border-radius:12px;background:#b58aff;color:#170f22;font-weight:700";
        button.addEventListener("click", () => location.reload());
        panel.append(heading, detail, hint, button);
        document.body.appendChild(panel);
      }
      const detail = document.getElementById("noirBootProblemDetail");
      if (detail) detail.textContent = String(message || "Unbekannter Startfehler").slice(0, 900);
    } catch (diagnosticError) {
      console.error("NOIR Diagnoseanzeige fehlgeschlagen:", diagnosticError);
    }
  }
  window.__noirShowBootProblem = showBootProblem;
  window.addEventListener("error", event => {
    showBootProblem(event.message || event.error?.message || "Ein Skriptfehler ist aufgetreten.");
  });
  window.addEventListener("unhandledrejection", event => {
    showBootProblem(event.reason?.message || String(event.reason || "Ein Hintergrundfehler ist aufgetreten."));
  });
  window.setTimeout(() => {
    if (!window.__NOIR_APP_READY) {
      showBootProblem("Der Startvorgang wurde nicht abgeschlossen. Bitte sende einen Screenshot dieser Meldung.");
    }
  }, 15000);
})();
/* ---------- ENDE START-DIAGNOSE ---------- */


/* =========================================================
   NOIR AI – NEUE APP.JS
   Supabase + KI-Chat + Charaktere + Chats + Gedächtnis
   ========================================================= */

/* ---------- 1. SUPABASE ---------- */

const SUPABASE_URL = "https://ywkurhuuhgvguvfgkvac.supabase.co";
const SUPABASE_ANON_KEY =
  "sb_publishable_pzppr8jGPamtpDvGQ4fxtA_MD14SdLH";

const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/* ---------- 2. HILFSFUNKTIONEN ---------- */

const $ = (id) => document.getElementById(id);

function safeJSON(value, fallback) {
  try {
    return JSON.parse(value) ?? fallback;
  } catch {
    return fallback;
  }
}

function loadJSON(key, fallback) {
  try {
    return safeJSON(window.localStorage.getItem(key), fallback);
  } catch (error) {
    console.warn("NOIR: Lokaler Speicher ist nicht verfügbar:", error);
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn("NOIR: Daten konnten lokal nicht gespeichert werden:", error);
    return false;
  }
}

function makeId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function toast(message) {
  const element = $("toast");

  if (!element) {
    console.log("NOIR:", message);
    return;
  }

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

/* ---------- 3. LOKALE DATEN ---------- */

const STORAGE_KEYS = {
  characters: "noir_chars",
  chats: "noir_chats",
  sessions: "noir_chat_sessions",
  memories: "noir_memories",
  characterLikes: "noir_character_likes",
  settings: "noir_chat_settings",
  modes: "noir_chat_modes",
  global: "noir_settings"
};

let characters = loadJSON(STORAGE_KEYS.characters, []);
let chats = loadJSON(STORAGE_KEYS.chats, {});
let chatSessions = loadJSON(STORAGE_KEYS.sessions, []);
let memories = loadJSON(STORAGE_KEYS.memories, {});
let autoMemories = loadJSON("noir_auto_memories", {});

// =====================================
// NOIR PERSONAS
// =====================================

let personas = loadJSON("noir_personas", []);
let stories = loadJSON("noir_stories", []);

function savePersonas() {
  saveJSON("noir_personas", personas);
}

function createPersonaId() {
  return "persona_" + makeId();
}

function getPersonaById(personaId) {
  if (!personaId) return null;

  return personas.find(
    persona => String(persona.id) === String(personaId)
  ) || null;
}

function createPersona(data = {}) {
  const persona = {
    id: createPersonaId(),
    name: data.name || "Neue Persona",
    gender: data.gender || "",
    age: data.age || "",
    likes: data.likes || "",
    dislikes: data.dislikes || "",
    appearance: data.appearance || "",
    description: data.description || "",
    relationship: data.relationship || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  personas.push(persona);
  savePersonas();

  return persona;
}

function updatePersona(personaId, data = {}) {
  const persona = getPersonaById(personaId);

  if (!persona) return false;

  persona.name = data.name ?? persona.name;
  persona.gender = data.gender ?? persona.gender;
  persona.age = data.age ?? persona.age;
  persona.likes = data.likes ?? persona.likes;
  persona.dislikes = data.dislikes ?? persona.dislikes;
  persona.appearance = data.appearance ?? persona.appearance;
  persona.description = data.description ?? persona.description;
  persona.relationship = data.relationship ?? persona.relationship;
  persona.updatedAt = new Date().toISOString();

  savePersonas();

  return true;
}

function deletePersona(personaId) {
  const index = personas.findIndex(
    persona => String(persona.id) === String(personaId)
  );

  if (index === -1) return false;

  personas.splice(index, 1);
  savePersonas();

  // Persona-Zuordnungen werden in einem späteren Schritt
  // ebenfalls bereinigt.

  return true;
}

// =====================================
// NOIR PERSONA EDITOR
// =====================================

function renderPersonas() {
  const grid = $("personaGrid");
  if (!grid) return;

  if (!personas.length) {
    grid.innerHTML = `
      <p class="empty-state">
        Du hast noch keine Personas erstellt.
      </p>
    `;
    return;
  }

  grid.innerHTML = personas.map(persona => `
    <article class="persona-card">
      <div class="persona-card-content">
        <h3>${escapeHTML(persona.name)}</h3>

        <p>
          ${escapeHTML(persona.gender || "Keine Angabe")}
          ${persona.age ? " · " + escapeHTML(String(persona.age)) + " Jahre" : ""}
        </p>

        <p class="persona-relationship">
          ${escapeHTML(persona.relationship || "Keine Beziehung angegeben")}
        </p>

        <p>
          ${escapeHTML(persona.description || "Keine Beschreibung")}
        </p>

        <button
          type="button"
          class="secondary-btn edit-persona-btn"
          data-persona-id="${escapeHTML(persona.id)}">
          Bearbeiten
        </button>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll(".edit-persona-btn").forEach(button => {
    button.addEventListener("click", () => {
      openPersonaEditor(button.dataset.personaId);
    });
  });
}

function openPersonaEditor(personaId = null) {
  const persona = personaId
    ? getPersonaById(personaId)
    : null;

  $("personaDialogTitle").textContent = persona
    ? "Persona bearbeiten"
    : "Persona erstellen";

  $("personaId").value = persona?.id || "";
  $("personaName").value = persona?.name || "";
  $("personaGender").value = persona?.gender || "";
  $("personaAge").value = persona?.age || "";
  $("personaDescription").value = persona?.description || "";
  $("personaLikes").value = persona?.likes || "";
  $("personaDislikes").value = persona?.dislikes || "";
  $("personaAppearance").value = persona?.appearance || "";
  $("personaRelationship").value = persona?.relationship || "";

  $("deletePersonaBtn").hidden = !persona;

  $("personaDialog")?.showModal();
}

function savePersonaFromEditor() {
  const name = $("personaName").value.trim();

  if (!name) {
    toast("Bitte gib deiner Persona einen Namen.");
    $("personaName").focus();
    return;
  }

  const data = {
    name,
    gender: $("personaGender").value,
    age: $("personaAge").value,
    description: $("personaDescription").value.trim(),
    likes: $("personaLikes").value.trim(),
    dislikes: $("personaDislikes").value.trim(),
    appearance: $("personaAppearance").value.trim(),
    relationship: $("personaRelationship").value.trim()
  };

  const personaId = $("personaId").value;

  if (personaId) {
    updatePersona(personaId, data);
    toast("Persona aktualisiert.");
  } else {
    createPersona(data);
    toast("Persona erstellt.");
  }

  $("personaDialog")?.close();

  renderPersonas();
}

function deletePersonaFromEditor() {
  const personaId = $("personaId").value;

  if (!personaId) return;

  if (!confirm("Möchtest du diese Persona wirklich löschen?")) {
    return;
  }

  deletePersona(personaId);

  $("personaDialog")?.close();

  renderPersonas();

  toast("Persona gelöscht.");
}

function bindChatPersonaMenu() {
  const icon = $("chatPersonaBtn");
  const menu = $("chatPersonaMenu");

  if (!icon || !menu) return;

  icon.addEventListener("click", () => menu.showModal());

  $("closeChatPersonaMenu")?.addEventListener("click", () => {
    menu.close();
  });

  $("createChatPersonaAction")?.addEventListener("click", () => {
    menu.close();
    setTimeout(() => openPersonaEditor(), 100);
  });

  $("selectChatPersonaAction")?.addEventListener("click", () => {
    menu.close();

    const select = $("chatPersonaSelect");
    const dialog = $("chatPersonaSelectDialog");

    if (!select || !dialog) return;

    select.innerHTML = '<option value="">Keine Persona</option>';

    personas.forEach(persona => {
      const option = document.createElement("option");
      option.value = persona.id;
      option.textContent = persona.name;
      select.appendChild(option);
    });

    const session = chatSessions.find(
      item => String(item.id) === String(activeChatId)
    );

    select.value = session?.personaId || "";
    dialog.showModal();
  });

  $("closeChatPersonaSelect")?.addEventListener("click", () => {
    $("chatPersonaSelectDialog")?.close();
  });

  $("confirmChatPersonaBtn")?.addEventListener("click", () => {
    const session = chatSessions.find(
      item => String(item.id) === String(activeChatId)
    );

    if (!session) {
      alert("Bitte öffne zuerst einen Chat.");
      return;
    }

    session.personaId = $("chatPersonaSelect").value || null;
    session.updatedAt = new Date().toISOString();

    saveSessions();

    $("chatPersonaSelectDialog").close();

    const selected = getPersonaById(session.personaId);
    $("chatPersonaBtn").title = selected
      ? "Persona: " + selected.name
      : "Persona auswählen";
  });

  $("editSelectedPersonaBtn")?.addEventListener("click", () => {
    const personaId = $("chatPersonaSelect")?.value;

    if (!personaId) {
      alert("Bitte wähle zuerst eine Persona aus.");
      return;
    }

    $("chatPersonaSelectDialog").close();
    openPersonaEditor(personaId);
  });

  $("editChatPersonaAction")?.addEventListener("click", () => {
    menu.close();

    const session = chatSessions.find(
      item => String(item.id) === String(activeChatId)
    );

    const persona = session?.personaId
      ? getPersonaById(session.personaId)
      : null;

    if (!persona) {
      alert("Bitte wähle zuerst eine Persona aus.");
      return;
    }

    openPersonaEditor(persona.id);
  });
}
function bindPersonaEditor() {
  $("createPersonaBtn")?.addEventListener("click", () => {
    openPersonaEditor();
  });

  $("savePersonaBtn")?.addEventListener(
    "click",
    savePersonaFromEditor
  );

  $("deletePersonaBtn")?.addEventListener(
    "click",
    deletePersonaFromEditor
  );

  $("closePersonaBtn")?.addEventListener("click", () => {
    $("personaDialog")?.close();
  });
}

function saveStories() {
  saveJSON("noir_stories", stories);
}

function renderStories() {
  const container = $("myStoryList");
  if (!container) return;

  container.replaceChildren();

  if (!stories.length) {
    container.innerHTML = '<p class="empty-state">Du hast noch keine Geschichten gespeichert.</p>';
    return;
  }

  stories.slice().sort((a, b) =>
    String(b.updatedAt || b.createdAt || "").localeCompare(
      String(a.updatedAt || a.createdAt || "")
    )
  ).forEach((story) => {
    const card = document.createElement("article");
    card.className = "story-library-card";

    const title = document.createElement("h3");
    title.textContent = story.name || "Unbenannte Geschichte";

    const description = document.createElement("p");
    description.textContent = story.description || story.background || "Keine Beschreibung.";

    const details = document.createElement("p");
    details.className = "story-library-details";
    details.textContent = story.background || "";

    const play = document.createElement("button");
    play.type = "button";
    play.className = "primary-btn";
    play.textContent = "Mit dieser Geschichte spielen";
    play.addEventListener("click", () => startStoryWithCharacter(story.id));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger-btn";
    remove.textContent = "Geschichte löschen";
    remove.addEventListener("click", () => {
      if (!confirm("Möchtest du diese Geschichte wirklich löschen?")) return;
      stories = stories.filter((item) => item.id !== story.id);
      saveStories();
      renderStories();
      toast("Geschichte gelöscht.");
    });

    card.append(title, description, details, play, remove);
    container.appendChild(card);
  });
}

async function startStoryWithCharacter(storyId) {
  const story = stories.find((item) => String(item.id) === String(storyId));
  if (!story) return;
  pendingStoryId = story.id;
  openNewChatDialog();
}

function addStoryCharacterRow(item = {}) { const row=document.createElement("div"); row.className="story-character-entry"; row.innerHTML='<input class="story-character-name" maxlength="50" placeholder="Name des Charakters"><textarea class="story-character-details" maxlength="20000" placeholder="Aussehen und Persönlichkeit …"></textarea><button type="button" aria-label="Entfernen">×</button>'; row.querySelector(".story-character-name").value=item.name||""; row.querySelector(".story-character-details").value=item.description||item.personality||""; row.querySelector("button").addEventListener("click",()=>row.remove()); $("storyCharactersList")?.appendChild(row); }

function saveStoryFromEditor() {
  const name = $("storyName")?.value.trim();
  if (!name) {
    toast("Bitte gib deiner Geschichte einen Namen.");
    $("storyName")?.focus();
    return;
  }

  const story = {
    id: makeId(),
    name,
    background: $("storyBackground")?.value.trim() || "",
    description: $("storyDescription")?.value.trim() || "",
    greeting: $("storyGreeting")?.value.trim() || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  stories.push(story);
  saveStories();

  $("storyForm")?.reset();
  $("storyDialog")?.close();
  renderStories();
  toast("Geschichte wurde auf diesem Gerät gespeichert.");
}

let likedCharacters = loadJSON(STORAGE_KEYS.characterLikes, []);
let chatSettings = loadJSON(STORAGE_KEYS.settings, {});
let chatModes = loadJSON(STORAGE_KEYS.modes, {});

let globalSettings = loadJSON(STORAGE_KEYS.global, {
  creativity: 85,
  responseLength: "normal",
  writingStyle: "Natürlich"
});

/* ---------- 4. APP-STATUS ---------- */

let noirUser = null;
let isNoirAdmin = false;
let activeCharacter = null;
let activeChatId = null;
let selectedCategory = "Alle";
let pendingStoryId = null;
let selectedImageFile = null;

let authInitialized = false;
let authListenerInitialized = false;
let authGateActive = false;

const NOIR_PRIVACY_VERSION = "2026-12-22.2";
let privacyGateActive = false;

async function hasCurrentPrivacyAcceptance() {
  if (!noirUser || !supabaseClient) return false;
  const { data, error } = await supabaseClient
    .from("noir_privacy_acceptances")
    .select("id")
    .eq("user_id", noirUser.id)
    .eq("policy_version", NOIR_PRIVACY_VERSION)
    .maybeSingle();
  if (error) {
    console.error("NOIR Datenschutzstatus:", error);
    const status = $("privacyStatus");
    if (status) status.textContent = "Dein Datenschutzstatus konnte nicht geprüft werden. Bitte versuche es erneut oder melde dich später wieder an.";
    return false;
  }
  return Boolean(data);
}

function showPrivacyGate() {
  privacyGateActive = true;
  $("app")?.classList.add("privacy-locked");
  document.body.classList.add("privacy-required");
  const close = $("closePrivacyBtn");
  const signout = $("privacySignOutBtn");
  const checkbox = $("privacyAcknowledgement");
  const accept = $("acceptPrivacyBtn");
  if (close) close.hidden = true;
  if (signout) signout.hidden = false;
  if (checkbox) checkbox.checked = false;
  if (accept) {
    accept.disabled = true;
    accept.textContent = "Datenschutzhinweise bestätigen";
  }
  const dialog = $("privacyDialog");
  if (dialog && !dialog.open) dialog.showModal();
}

function openPrivacyInformation() {
  const checkbox = $("privacyAcknowledgement");
  const accept = $("acceptPrivacyBtn");
  const close = $("closePrivacyBtn");
  const signout = $("privacySignOutBtn");
  if (checkbox) checkbox.checked = true;
  if (accept) {
    accept.disabled = false;
    accept.textContent = "Schließen";
  }
  if (close) close.hidden = false;
  if (signout) signout.hidden = true;
  $("privacyDialog")?.showModal();
}

async function savePrivacyAcceptance() {
  if (!noirUser || !supabaseClient) {
    toast("Bitte melde dich zuerst an.");
    return false;
  }
  const button = $("acceptPrivacyBtn");
  if (button) {
    button.disabled = true;
    button.textContent = "Wird gespeichert …";
  }
  const { error } = await supabaseClient
    .from("noir_privacy_acceptances")
    .insert({
      user_id: noirUser.id,
      policy_version: NOIR_PRIVACY_VERSION
    });
  if (error) {
    console.error("NOIR Datenschutzbestätigung:", error);
    if (button) {
      button.disabled = false;
      button.textContent = "Erneut versuchen";
    }
    const status = $("privacyStatus");
    if (status) status.textContent = "Die Bestätigung konnte nicht gespeichert werden. Bitte prüfe die Supabase-Datenbankmigration und versuche es erneut.";
    return false;
  }
  return true;
}

function bindPrivacyDialog() {
  $("privacyAcknowledgement")?.addEventListener("change", (event) => {
    const button = $("acceptPrivacyBtn");
    if (button && privacyGateActive) button.disabled = !event.target.checked;
  });
  $("closePrivacyBtn")?.addEventListener("click", () => {
    if (!privacyGateActive) $("privacyDialog")?.close();
  });
  $("acceptPrivacyBtn")?.addEventListener("click", async () => {
    if (privacyGateActive) {
      if (!$("privacyAcknowledgement")?.checked) return;
      const saved = await savePrivacyAcceptance();
      if (!saved) return;
      privacyGateActive = false;
      $("app")?.classList.remove("privacy-locked");
      document.body.classList.remove("privacy-required");
      $("privacyDialog")?.close();
      await afterLogin();
    } else {
      $("privacyDialog")?.close();
    }
  });
  $("privacySignOutBtn")?.addEventListener("click", signOut);
}

function lockAppForAuth() {
  if (noirUser) return;
  authGateActive = true;
  $("app")?.classList.add("auth-locked");
  document.body.classList.add("auth-required");
  const closeButton = $("closeAuthBtn");
  if (closeButton) closeButton.hidden = true;
}

function showMandatoryAuthGate() {
  if (noirUser) {
    releaseMandatoryAuthGate();
    return;
  }
  lockAppForAuth();
  const dialog = $("authDialog");
  const status = $("authStatus");
  if (status) status.textContent = "Bitte melde dich an oder registriere dich, um NOIR AI zu nutzen.";
  if (dialog && !dialog.open) dialog.showModal();
}

function releaseMandatoryAuthGate() {
  authGateActive = false;
  $("app")?.classList.remove("auth-locked");
  document.body.classList.remove("auth-required");
  const closeButton = $("closeAuthBtn");
  if (closeButton) closeButton.hidden = false;
  const dialog = $("authDialog");
  if (dialog?.open) dialog.close();
}
let editorInitialized = false;
let chatFormInitialized = false;
let appInitialized = false;

/* ---------- 5. STARTER-CHARAKTERE ---------- */


let defaultCharacters = [
  {
    id: "ghost",
    name: "Simon Ghost Riley",
    category: "Gaming",
    age: "30",
    personality: "Verschlossen, loyal, direkt und beschützend.",
    background: "Ein erfahrener Soldat mit einer geheimnisvollen Vergangenheit.",
    greeting: "Du bist spät dran. Ich habe schon auf dich gewartet.",
    avatar: "💀",
    image: "./images/ghost.png(1).png",
    owner_id: null,
    is_public: true,
    starter: true
  },
  {
    id: "konig",
    name: "König",
    category: "Gaming",
    age: "30",
    personality: "Groß, zurückhaltend, aufmerksam und manchmal unsicher.",
    background: "Ein österreichischer Soldat mit einer bewegten Vergangenheit.",
    greeting: "Oh... da bist du ja. Ich hatte gehofft, dich zu sehen.",
    avatar: "🖤",
    image: "./images/Konig.png.png",
    owner_id: null,
    is_public: true,
    starter: true
  },
  {
    id: "soap",
    name: "John Soap MacTavish",
    category: "Gaming",
    age: "28",
    personality: "Humorvoll, mutig, selbstbewusst und loyal.",
    background: "Ein Soldat, der auch in schwierigen Situationen seinen Humor behält.",
    greeting: "Na endlich! Ich dachte schon, du lässt mich warten.",
    avatar: "⚔️",
    image: "/noir_neuaufbau/images/Soap.png.png",
    owner_id: null,
    is_public: true,
    starter: true
  },
  {
    id: "price",
    name: "Captain Price",
    category: "Gaming",
    age: "40",
    personality: "Ruhig, erfahren, verantwortungsbewusst und bestimmend.",
    background: "Ein erfahrener Captain, der seine Leute niemals im Stich lässt.",
    greeting: "Setz dich. Wir müssen reden.",
    avatar: "🎖️",
    image: "/noir_neuaufbau/images/price.png.png",
    owner_id: null,
    is_public: true,
    starter: true
  },
  {
    id: "raven",
    name: "Raven",
    category: "Fantasy",
    age: "27",
    personality: "Geheimnisvoll, intelligent und unabhängig.",
    background: "Ein Wanderer zwischen alten Königreichen und vergessenen Welten.",
    greeting: "Ich habe dich bereits erwartet.",
    avatar: "🐦‍⬛",
    image: "/noir_neuaufbau/images/raven.png.png",
    owner_id: null,
    is_public: true,
    starter: true
  },
  {
    id: "mia",
    name: "Mia",
    category: "Alltag",
    age: "24",
    personality: "Offen, herzlich, humorvoll und aufmerksam.",
    background: "Eine lebensfrohe junge Frau, die gerne neue Menschen kennenlernt.",
    greeting: "Hey! Schön, dass du da bist. Wie war dein Tag?",
    avatar: "🌙",
    image: "/noir_neuaufbau/images/mia.png.png",
    owner_id: null,
    is_public: true,
    starter: true
  }
];

if (!Array.isArray(characters)) characters = [];
if (!Array.isArray(chatSessions)) chatSessions = [];
if (!Array.isArray(likedCharacters)) likedCharacters = [];

if (characters.length === 0) {
  characters = [...defaultCharacters];
  saveJSON(STORAGE_KEYS.characters, characters);
}

/* ---------- 6. SPEICHERFUNKTIONEN ---------- */

function saveCharacters() {
  saveJSON(STORAGE_KEYS.characters, characters);
}

async function loadDefaultCharactersFromCloud() {
  if (!supabaseClient || !noirUser) return false;
  try {
    const { data, error } = await supabaseClient
      .from("noir_default_characters")
      .select("id, character_data");
    if (error) throw error;

    const overrides = new Map((data || []).map(row => [String(row.id), row.character_data || {}]));
    defaultCharacters = defaultCharacters.map(seed => {
      const override = overrides.get(String(seed.id));
      return override
        ? { ...seed, ...override, id: String(seed.id), local_id: String(seed.id), owner_id: null, starter: true, is_public: true }
        : seed;
    });

    characters = characters.map(character => {
      if (!character?.starter) return character;
      const updated = defaultCharacters.find(item => String(item.id) === String(character.local_id || character.id));
      return updated ? { ...updated } : character;
    });
    saveCharacters();
    return true;
  } catch (error) {
    console.error("NOIR Standardcharaktere konnten nicht geladen werden:", error);
    if (error.code === "42P01" || /noir_default_characters/i.test(error.message || "")) {
      console.warn("Die Migration noir_default_characters.sql muss noch in Supabase ausgeführt werden.");
    }
    return false;
  }
}

async function saveDefaultCharacterToCloud(character) {
  if (!isNoirAdmin || !supabaseClient) {
    throw new Error("Nur ein NOIR-Admin darf Standardcharaktere bearbeiten.");
  }
  const payload = {
    ...character,
    id: String(character.id),
    local_id: String(character.id),
    owner_id: null,
    starter: true,
    is_public: true
  };
  const { error } = await supabaseClient
    .from("noir_default_characters")
    .upsert({
      id: String(character.id),
      character_data: payload,
      updated_at: new Date().toISOString()
    }, { onConflict: "id" });
  if (error) throw error;

  const index = defaultCharacters.findIndex(item => String(item.id) === String(character.id));
  if (index >= 0) defaultCharacters[index] = payload;
  else defaultCharacters.push(payload);

  const localIndex = characters.findIndex(item => String(item.local_id || item.id) === String(character.id));
  if (localIndex >= 0) characters[localIndex] = { ...payload };
  else characters.push({ ...payload });
  saveCharacters();
  return payload;
}

function saveChats() {
  saveJSON(STORAGE_KEYS.chats, chats);
}

function saveSessions() {
  // Unbegonnene Entwürfe bleiben nur während des geöffneten Chats im Speicher.
  saveJSON(STORAGE_KEYS.sessions, chatSessions.filter(session => !session.pending));
}

function saveMemories() {
  saveJSON(STORAGE_KEYS.memories, memories);
}
function saveAutoMemories() {
  saveJSON("noir_auto_memories", autoMemories);
}


async function updateCharacterMemory(character) {
  if (!character) return;

  const id = String(character.local_id || character.id);
  const settings = getSettingsForCharacter(id);

  if (!settings.memoryEnabled) return;

  const history = (chats[activeChatId] || [])
    .filter((message) =>
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim()
    )
    .slice(-40);

  if (history.length < 6) return;

  const previousMemory = autoMemories[id] || "";

  const prompt = `
Du bist das Langzeitgedächtnis von ${character.name}.

Deine Aufgabe ist es, wichtige Informationen aus der gemeinsamen
Geschichte dauerhaft und zuverlässig festzuhalten.

BISHERIGES GEDÄCHTNIS:
${previousMemory || "Noch keine Erinnerungen vorhanden."}

WAS DU SPEICHERN SOLLST:

1. GEMEINSAME ERLEBNISSE
- Besondere gemeinsame Situationen
- Wichtige Ereignisse und Wendepunkte
- Erlebnisse, die später wieder aufgegriffen werden können

2. BEZIEHUNG
- Entwicklung der Beziehung
- Vertrauen, Nähe, Konflikte und Versöhnungen
- Bedeutende emotionale Momente

3. PERSÖNLICHE INFORMATIONEN
- Namen, Vorlieben und Abneigungen
- Persönliche Hintergründe
- Wichtige Gewohnheiten

4. VERSPRECHEN UND ABSPRACHEN
- Gegebene Versprechen
- Geheimnisse und wichtige Vereinbarungen
- Gemeinsame Pläne

5. LAUFENDE GESCHICHTE
- Aktuelle Situation
- Wichtige offene Fragen
- Noch nicht abgeschlossene Ereignisse

WAS DU NICHT SPEICHERN SOLLST:
- Einfache Begrüßungen und Verabschiedungen
- Wiederholte Anreden
- Testnachrichten und zufällige Zeichenfolgen
- Belanglose Einzelnachrichten
- Unwichtige Beschreibungen ohne Bedeutung für die Geschichte

WICHTIGE REGELN:
- Erfinde niemals Erinnerungen.
- Unterscheide tatsächliche Ereignisse von Vermutungen.
- Behalte wichtige ältere Erinnerungen.
- Aktualisiere veraltete Informationen nur, wenn neue Nachrichten sie eindeutig korrigieren.
- Fasse zusammen, statt Informationen mehrfach zu speichern.
- Schreibe in der dritten Person und verständlich.
- Halte das Gedächtnis übersichtlich und auf maximal 8000 Zeichen begrenzt.

Wenn der neue Gesprächsverlauf keine wichtigen Informationen enthält,
behalte das bisherige Gedächtnis unverändert bei.

Gib ausschließlich das vollständige aktualisierte Gedächtnis zurück.
`;

  try {
    const conversation = history.map((message) => ({
      role: message.role,
      content: message.content
    }));

    const answer = await noirAI([
      { role: "system", content: prompt },
      ...conversation
    ], 0.3);

    const updatedMemory = answer.trim();

    if (!updatedMemory) return;

    autoMemories[id] = updatedMemory.slice(0, 8000);

    saveAutoMemories();

    console.log(
      "NOIR: Charakter-Gedächtnis aktualisiert.",
      character.name
    );

  } catch (error) {
    console.error("NOIR Gedächtnis-Update:", error);
  }
}


function saveChatSettings() {
  saveJSON(STORAGE_KEYS.settings, chatSettings);
}

function saveChatModes() {
  saveJSON(STORAGE_KEYS.modes, chatModes);
}

function saveGlobalSettings() {
  saveJSON(STORAGE_KEYS.global, globalSettings);
}

/* ---------- 7. CHARAKTER-HILFSFUNKTIONEN ---------- */

function getCharacterById(id) {
  return [...characters, ...defaultCharacters].find((character) =>
    String(character.id) === String(id) ||
    String(character.local_id) === String(id) ||
    String(character.cloudId) === String(id)
  );
}

function getCharacterName(character) {
  return character?.name || "Unbekannter Charakter";
}

function getCharacterImage(character) {
  const characterId = String(
    character?.local_id || character?.id || character?.cloudId || ""
  ).toLowerCase();

  // Ein vom Admin gespeichertes Bild hat Vorrang vor dem ursprünglichen Starterbild.
  const savedImage = character?.image_url || character?.image || "";
  if (savedImage) return savedImage;

  const starter = defaultCharacters.find((item) =>
    String(item.id).toLowerCase() === characterId
  );
  return starter?.image_url || starter?.image || "";
}

function getCharacterAvatar(character) {
  const image = getCharacterImage(character);

  if (image) {
    return `<img src="${escapeHTML(image)}" alt="${escapeHTML(getCharacterName(character))}">`;
  }

  return escapeHTML(character?.avatar || "✨");
}

/* ---------- 8. ANSICHTEN ---------- */


function showView(viewName) {
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.remove("active");
  });

  const target = $(viewName);

  if (target) {
    target.classList.add("active");

    // Die zuletzt geöffnete normale Ansicht speichern
    if (viewName !== "chatView") {
      localStorage.setItem("noir_last_view", viewName);
    }
  }

  document.querySelectorAll(".bottom-nav button").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.view === viewName
    );
  });

  if (viewName === "homeView") loadCommunityFeed();
  if (viewName === "searchView") renderSearchResults($("globalSearchInput")?.value || "");
  if (viewName === "chatsView") {
    renderChatList();
    renderChatNotifications();
  }
  if (viewName === "profileView") renderProfile();
  if (viewName === "walletView") { refreshNoirWallet(); renderNoirShop(); renderNoirSubscriptions(); }
  if (viewName === "createView") {
    renderMyCharacters();
    renderStories();
  }

  // Dynamisch erzeugte Ansichten direkt nach dem Rendern übersetzen.
  if (target && Boolean(getActiveTranslationLanguage())) {
    setTimeout(() => translateInterface(target), 120);
  }
}


/* ---------- 9. CHARAKTERE AUS SUPABASE LADEN ---------- */

async function loadCloudCharacters() {
  if (!supabaseClient || !noirUser) return;

  try {
    const { data, error } = await supabaseClient
      .from("characters")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) throw error;

    const cloudCharacters = (data || []).map((item) => ({
      ...item,
      id: item.local_id || item.id,
      cloudId: item.id,
      local_id: item.local_id || item.id,
      avatar: "✨",
      starter: false
    }));

    for (const cloudCharacter of cloudCharacters) {
      const index = characters.findIndex((character) =>
        String(character.local_id || character.id) ===
          String(cloudCharacter.local_id) ||
        String(character.cloudId || "") === String(cloudCharacter.cloudId)
      );

      if (index >= 0) {
        characters[index] = {
          ...characters[index],
          ...cloudCharacter
        };
      } else {
        characters.push(cloudCharacter);
      }
    }

    saveCharacters();
    renderCharacters();
    renderMyCharacters();

    console.log("NOIR: Cloud-Charaktere geladen:", cloudCharacters.length);
  } catch (error) {
    console.error("NOIR Cloud-Charaktere:", error);
    toast("Charaktere konnten nicht aus der Cloud geladen werden.");
  }
}

/* ---------- 10. CHARAKTER IN SUPABASE SPEICHERN ---------- */

async function syncCharacterToCloud(character) {
  if (!supabaseClient || !noirUser) {
    throw new Error("Bitte melde dich zuerst an.");
  }

  const localId = String(character.local_id || character.id);

  const ownerId = character.owner_id || noirUser.id;
  const payload = {
    owner_id: ownerId,
    local_id: localId,
    name: character.name,
    category: character.category || "Eigene",
    age: String(character.age || ""),
    personality: character.personality || "",
    background: character.background || "",
    greeting: character.greeting || "",
    image_url: character.image_url || character.image || null,
    is_public: Boolean(character.is_public),
    updated_at: new Date().toISOString()
  };

  let query = supabaseClient
    .from("characters")
    .select("id")
    .eq("owner_id", ownerId)
    .eq("local_id", localId)
    .maybeSingle();

  const { data: existing, error: findError } = await query;

  if (findError) throw findError;

  let result;

  if (existing?.id) {
    result = await supabaseClient
      .from("characters")
      .update(payload)
      .eq("id", existing.id)
      .eq("owner_id", ownerId)
      .select()
      .single();
  } else {
    result = await supabaseClient
      .from("characters")
      .insert(payload)
      .select()
      .single();
  }

  if (result.error) throw result.error;

  character.cloudId = result.data.id;
  character.local_id = localId;

  return result.data;
}

/* ---------- 11. CHARAKTERBILD HOCHLADEN ---------- */

async function uploadCharacterImage(file, characterId, ownerId = noirUser?.id) {
  if (!file) return null;

  if (!supabaseClient || !noirUser) {
    throw new Error("Zum Hochladen eines Bildes musst du angemeldet sein.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Bitte wähle eine Bilddatei aus.");
  }

  const maxSize = 2 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error("Das Bild darf höchstens 2 MB groß sein.");
  }

  const extension = file.name.split(".").pop().toLowerCase();
  const allowedExtensions = ["jpg", "jpeg", "png", "webp", "gif"];
  const safeExtension = allowedExtensions.includes(extension)
    ? extension
    : "jpg";

  const filePath =
    `${ownerId}/${characterId}.${safeExtension}`;

  const { error: uploadError } = await supabaseClient
    .storage
    .from("noir-characters")
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type
    });

  if (uploadError) {
    console.error("NOIR Bild-Upload:", uploadError);
    throw new Error(
      "Bild-Upload fehlgeschlagen. Prüfe die Storage-Berechtigungen."
    );
  }

  const { data } = supabaseClient
    .storage
    .from("noir-characters")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

/* ---------- 12. SICHTBARE CHARAKTERE ---------- */

function getVisibleCharacters() {
  const unique = new Map();

  [...defaultCharacters, ...characters].forEach((character) => {
    if (!character) return;

    const key = String(
      character.local_id ||
      character.id ||
      character.name
    );

    const isOwnCharacter =
      noirUser &&
      character.owner_id === noirUser.id;

    if (
      isNoirAdmin ||
      character.starter ||
      character.is_public ||
      isOwnCharacter
    ) {
      unique.set(key, character);
    }
  });

  return [...unique.values()];
}

/* ---------- 13. CHARAKTERKARTEN ---------- */

function createCharacterCard(character) {
  const card = document.createElement("article");
  card.className = "character-card";

  const characterId = String(
    character.local_id || character.id
  );

  const isLiked = likedCharacters.includes(characterId);
  const image = getCharacterImage(character);

  card.innerHTML = `
    <div class="character-image">
      ${
        image
          ? `<img data-no-translate="true" src="${escapeHTML(image)}" alt="${escapeHTML(getCharacterName(character))}" loading="lazy">`
          : `<span>${escapeHTML(character.avatar || "✨")}</span>`
      }
    </div>
    <div class="character-info">
      <div class="character-info-header">
        <div>
          <h3 class="noir-no-translate">${escapeHTML(getCharacterName(character))}</h3>
          <p>${escapeHTML(character.category || "Eigene")}</p>
        </div>
        <button type="button" class="like-btn ${isLiked ? "active" : ""}"
          aria-label="Gefällt mir" aria-pressed="${isLiked ? "true" : "false"}">
          <span>${isLiked ? "♥" : "♡"}</span><small>${isLiked ? "1" : "0"}</small>
        </button>
      </div>
    </div>
  `;

  const characterImageElement = card.querySelector(".character-image img");
  if (characterImageElement) {
    characterImageElement.addEventListener("error", () => {
      const fallbackImage = defaultCharacters.find((item) =>
        String(item.id) === characterId
      );
      const fallbackSrc = fallbackImage?.image || fallbackImage?.image_url;
      if (fallbackSrc && characterImageElement.src !== new URL(fallbackSrc, location.href).href) {
        characterImageElement.src = fallbackSrc;
      } else {
        characterImageElement.remove();
        const avatar = document.createElement("span");
        avatar.textContent = character.avatar || "✨";
        card.querySelector(".character-image")?.appendChild(avatar);
      }
    }, { once: true });
  }

  card.addEventListener("click", (event) => {
    if (event.target.closest(".like-btn")) return;
    openCharacterProfile(characterId);
  });

  card.querySelector(".like-btn").addEventListener("click", (event) => {
    event.stopPropagation();
    toggleCharacterLike(characterId, event.currentTarget);
  });

  return card;
}

/* ---------- CHARAKTERPROFIL IM NOIR-STIL ---------- */
function openCharacterProfile(characterId) {
  const character = getCharacterById(characterId) ||
    defaultCharacters.find(item => String(item.id) === String(characterId));
  const dialog = $("characterProfileDialog");
  const content = $("characterProfileContent");
  if (!character || !dialog || !content) {
    if (character) openChat(characterId);
    return;
  }

  const image = getCharacterImage(character);
  const name = getCharacterName(character);
  const description = character.description || character.background || character.introduction || "Noch keine Beschreibung vorhanden.";
  const introduction = character.introduction || "";
  const greeting = character.greeting || "";
  const age = character.age ? String(character.age) + " Jahre" : "Erwachsen";
  const category = character.category || "NOIR-Charakter";

  content.innerHTML = `
    <div class="noir-character-hero" style="${image ? `--character-cover:url('${escapeHTML(image).replace(/'/g, "%27")}')` : ""}">
      <button type="button" class="noir-profile-back" data-close-character-profile aria-label="Zurück">←</button>
      <div class="noir-character-hero-shade"></div>
      <div class="noir-character-heading">
        <p class="eyebrow">NOIR CHARACTER</p>
        <h2 class="noir-no-translate">${escapeHTML(name)}</h2>
        <div class="noir-character-tags"><span>${escapeHTML(category)}</span><span>${escapeHTML(age)}</span><span>KI-Charakter</span></div>
      </div>
    </div>
    <div class="noir-character-profile-body">
      <div class="noir-character-profile-stats"><div><strong>NOIR</strong><small>Universum</small></div><div><strong>${escapeHTML(category)}</strong><small>Kategorie</small></div><div><strong>18+</strong><small>Erwachsener Charakter</small></div></div>
      <section><h3>Beschreibung</h3><p>${escapeHTML(description)}</p></section>
      ${introduction ? `<section><h3>Einführung</h3><p>${escapeHTML(introduction)}</p></section>` : ""}
      ${greeting ? `<section><h3>Begrüßung</h3><p class="noir-profile-greeting">${escapeHTML(greeting)}</p></section>` : ""}
      <button type="button" class="noir-start-chat-btn" id="startCharacterChatBtn">Gespräch beginnen <span>→</span></button>
    </div>
  `;

  content.querySelector("[data-close-character-profile]")?.addEventListener("click", () => dialog.close());
  content.querySelector("#startCharacterChatBtn")?.addEventListener("click", () => {
    dialog.close();
    openChat(character.local_id || character.id);
  });
  if (!dialog.open) dialog.showModal();
  // Dialog-Inhalte unmittelbar nach dem Öffnen in der aktiven App-Sprache scannen.
  setTimeout(() => translateInterface(dialog), 160);
}

/* ---------- 14. CHARAKTERE IN GRIDS RENDERN ---------- */

function renderGrid(elementId, list) {
  const grid = $(elementId);
  if (!grid) return;

  grid.replaceChildren();

  if (!list.length) {
    grid.innerHTML = `<p class="empty-state">Keine Charaktere gefunden.</p>`;
    return;
  }

  list.forEach((character) => {
    grid.appendChild(createCharacterCard(character));
  });
}

function renderCharacters() {
  const search = (
    $("searchInput")?.value ||
    ""
  ).trim().toLowerCase();

  const all = getVisibleCharacters();

  const filtered = all.filter((character) => {
    const matchesCategory =
      selectedCategory === "Alle" ||
      character.category === selectedCategory ||
      (
        selectedCategory === "Eigene" &&
        noirUser &&
        character.owner_id === noirUser.id
      );

    const matchesSearch =
      !search ||
      [
        character.name,
        character.category,
        character.personality,
        character.background
      ].some((value) =>
        String(value || "").toLowerCase().includes(search)
      );

    return matchesCategory && matchesSearch;
  });

  renderGrid("characterGrid", filtered);
renderGrid("searchResults", filtered);

renderGrid(
  "recommendedGrid",
  filtered.slice(0, 4)
);
  renderGrid(
    "trendingGrid",
    [...filtered].reverse().slice(0, 4)
  );

  renderGrid(
    "popularGrid",
    filtered.slice(0, 4)
  );

  renderGrid(
    "newestGrid",
    [...characters]
      .filter((character) =>
        character.starter ||
        character.is_public ||
        (noirUser && character.owner_id === noirUser.id)
      )
      .sort((a, b) =>
        String(b.updated_at || "").localeCompare(
          String(a.updated_at || "")
        )
      )
      .slice(0, 6)
  );
}

function renderMyCharacters() {
  if (!noirUser) {
    renderGrid("myCharacterGrid", []);
    return;
  }

  const ownCharacters = characters.filter(
    (character) => character.owner_id === noirUser.id
  );

  renderGrid("myCharacterGrid", ownCharacters);
}

/* ---------- 15. CHARAKTER-LIKES ---------- */

function toggleCharacterLike(characterId, button) {
  const id = String(characterId);
  const wasLiked = likedCharacters.includes(id);
  likedCharacters = wasLiked
    ? likedCharacters.filter((item) => item !== id)
    : [...likedCharacters, id];
  saveJSON(STORAGE_KEYS.characterLikes, likedCharacters);

  const isLiked = !wasLiked;
  button.classList.toggle("active", isLiked);
  button.setAttribute("aria-pressed", String(isLiked));
  button.querySelector("span").textContent = isLiked ? "♥" : "♡";
  button.querySelector("small").textContent = isLiked ? "1" : "0";
}

/* ---------- 16. SUCHE ---------- */

const discoverFilters = { interests:[], type:"Alle", voice:"Alle", event:"", identity:[], personality:[], relationship:[], mood:[], perspective:[], theme:[] };
let discoverTab = "Für dich";
function discoverText(item){return Object.entries(item||{}).filter(([k,v])=>!["image","image_url","avatar","id","owner_id"].includes(k)&&["string","number","boolean"].includes(typeof v)).map(([,v])=>String(v)).join(" ").toLowerCase();}
function matchesDiscoverFilters(item){
 const text=discoverText(item);
 const groups=["identity","personality","relationship","mood","perspective","theme"];
 if(discoverFilters.interests.length&&!discoverFilters.interests.some(v=>text.includes(v.toLowerCase())))return false;
 if(discoverFilters.voice!=="Alle"){const hasVoice=Boolean(item.voice_url||item.voice_id||item.has_voice||item.voiceEnabled);if((discoverFilters.voice==="Mit Stimme")!==hasVoice)return false;}
 if(discoverFilters.event&&String(item.event||item.event_name||"")!==discoverFilters.event)return false;
 return groups.every(group=>!discoverFilters[group].length||discoverFilters[group].some(v=>text.includes(v.toLowerCase())));
}
function renderSearchResults(query){
 const term=String(query||"").trim().toLowerCase();
 const allCharacters=getVisibleCharacters();
 const matchingCharacters=allCharacters.filter(character=>{
  const matchesTerm=!term||discoverText(character).includes(term);
  const matchesCategory=selectedCategory==="Alle"||character.category===selectedCategory||(selectedCategory==="Eigene"&&noirUser&&character.owner_id===noirUser.id);
  return matchesTerm&&matchesCategory&&matchesDiscoverFilters(character);
 });
 const type=discoverFilters.type;
 const resultRoot=$("searchResults"); if(!resultRoot)return;
 resultRoot.replaceChildren();
 let count=0;
 if(type!=="Geschichte"){
  let ordered=[...matchingCharacters];
  if(discoverTab==="Neuerscheinungen")ordered.sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||"")));
  if(discoverTab==="Beliebte Chats"||discoverTab==="Absolute Favoriten")ordered.sort((a,b)=>Number(b.like_count||0)-Number(a.like_count||0));
  if(discoverTab==="Magisch"||discoverTab==="Szenario"||discoverTab==="Schutzmafia"||discoverTab==="Wöchentliche Auswahl")ordered=ordered.filter(c=>discoverText(c).includes(discoverTab==="Schutzmafia"?"mafia":discoverTab.toLowerCase()));
  ordered.forEach(character=>resultRoot.appendChild(createCharacterCard(character)));
  count+=ordered.length;
 }
 if(type!=="Charakter"&&(!term||discoverTab==="Für dich")){
  const matchingStories=stories.filter(story=>(!term||discoverText(story).includes(term))&&(!discoverFilters.interests.length||discoverFilters.interests.some(v=>discoverText(story).includes(v.toLowerCase()))));
  matchingStories.forEach(story=>{
   const card=document.createElement("article");card.className="story-library-card discover-story-card";
   const title=document.createElement("h3");title.textContent=story.name||"Unbenannte Geschichte";
   const desc=document.createElement("p");desc.textContent=story.description||story.background||"Eigene Geschichte";
   const open=document.createElement("button");open.type="button";open.className="primary-btn";open.textContent="Geschichte starten";open.addEventListener("click",()=>startStoryWithCharacter(story.id));
   card.append(title,desc,open);resultRoot.appendChild(card);
  });count+=matchingStories.length;
 }
 if(!count)resultRoot.innerHTML='<p class="empty-state">Keine passenden Inhalte gefunden. Passe deine Filter an.</p>';
 $("discoverResultTitle").textContent=discoverTab;
 $("discoverResultCount").textContent=count+" Inhalte";
}
function updateDiscoverFilterButtons(){
 document.querySelectorAll("#discoverFilterDialog .filter-chip").forEach(button=>{
  const group=button.dataset.filterGroup,value=button.dataset.filterValue;
  const active=group==="type"||group==="voice"?discoverFilters[group]===value:discoverFilters[group]?.includes(value);
  button.classList.toggle("active",Boolean(active));
 });
}
function refreshDiscoverEvents(){
 const wrap=$("discoverEventOptions"),preview=$("discoverEventCharacters");if(!wrap)return;
 const events=[...new Set(getVisibleCharacters().map(c=>c.event||c.event_name).filter(Boolean).map(String))];
 wrap.replaceChildren();preview.replaceChildren();
 if(!events.length){wrap.innerHTML='<span class="filter-hint">Zurzeit sind keine Events hinterlegt.</span>';return;}
 events.forEach(eventName=>{const b=document.createElement("button");b.type="button";b.className="filter-chip";b.dataset.filterGroup="event";b.dataset.filterValue=eventName;b.textContent=eventName;wrap.appendChild(b);});
 if(discoverFilters.event){getVisibleCharacters().filter(c=>String(c.event||c.event_name||"")===discoverFilters.event).forEach(c=>{const n=document.createElement("span");n.className="event-character";n.textContent=c.name;preview.appendChild(n);});}
}
function bindDiscoverFilters(){
 $("openDiscoverFilter")?.addEventListener("click",()=>{$("discoverFilterDialog")?.showModal();refreshDiscoverEvents();updateDiscoverFilterButtons();});
 $("closeDiscoverFilter")?.addEventListener("click",()=>$("discoverFilterDialog")?.close());
 $("editDiscoverInterests")?.addEventListener("click",event=>{const button=event.currentTarget;const editing=button.dataset.editing!=="true";button.dataset.editing=String(editing);button.textContent=editing?"✓ Fertig":"✎ Bearbeiten";$("discoverInterestTags")?.classList.toggle("editing",editing);toast(editing?"Wähle deine Interessen aus.":"Interessen-Auswahl beendet.");});
 $("discoverFilterDialog")?.addEventListener("click",event=>{
  const b=event.target.closest("[data-filter-group]");if(!b)return;
  const group=b.dataset.filterGroup,value=b.dataset.filterValue;
  if(group==="type"||group==="voice")discoverFilters[group]=value;
  else if(group==="event")discoverFilters.event=discoverFilters.event===value?"":value;
  else{const list=discoverFilters[group];const i=list.indexOf(value);if(i>=0)list.splice(i,1);else list.push(value);}
  updateDiscoverFilterButtons();refreshDiscoverEvents();
 });
 $("resetDiscoverFilters")?.addEventListener("click",()=>{
  Object.assign(discoverFilters,{interests:[],type:"Alle",voice:"Alle",event:"",identity:[],personality:[],relationship:[],mood:[],perspective:[],theme:[]});
  updateDiscoverFilterButtons();refreshDiscoverEvents();toast("Filter zurückgesetzt.");
 });
 $("applyDiscoverFilters")?.addEventListener("click",()=>{$("discoverFilterDialog")?.close();renderSearchResults($("globalSearchInput")?.value||"");toast("Filter angewendet.");});
 document.querySelectorAll("[data-discover-tab]").forEach(button=>button.addEventListener("click",()=>{
  discoverTab=button.dataset.discoverTab;document.querySelectorAll("[data-discover-tab]").forEach(b=>b.classList.toggle("active",b===button));
  if(["Magisch","Szenario","Schutzmafia"].includes(discoverTab)){const term=discoverTab==="Schutzmafia"?"mafia":discoverTab; $("globalSearchInput").value=term;}
  else $("globalSearchInput").value="";
  renderSearchResults($("globalSearchInput").value);
 }));
}


/* ---------- 17. CHARAKTER-EDITOR ÖFFNEN ---------- */

function openCharacterEditor(characterId = null) {
  const dialog = $("editorDialog");
  const form = $("editorForm");

  if (!dialog || !form) return;

  form.reset();
  selectedImageFile = null;

  const character = characterId
    ? getCharacterById(characterId)
    : null;

  if (character && character.owner_id !== noirUser?.id && !isNoirAdmin) {
    toast("Du kannst nur deine eigenen Charaktere bearbeiten.");
    return;
  }

  $("editorTitle").textContent = character
    ? "Charakter bearbeiten"
    : "Charakter erstellen";

  $("editId").value = character
    ? String(character.local_id || character.id)
    : "";

  $("charName").value = character?.name || "";
  $("charCategory").value = character?.category || "Eigene";
  $("charAge").value = character?.age || "25";
  $("charPersonality").value = character?.personality || "";
  $("charBackground").value = character?.background || "";
  $("charGreeting").value = character?.greeting || "";
  $("charPublic").checked = Boolean(character?.is_public);

  const preview = $("previewAvatar");

  if (preview) {
    const image = getCharacterImage(character);

    preview.innerHTML = image
      ? `<img src="${escapeHTML(image)}" alt="Vorschau">`
      : escapeHTML(character?.avatar || "✨");
  }

  const deleteButton = $("deleteChar");

  if (deleteButton) {
    // NOIR-Standardcharaktere werden bearbeitet, aber nicht über den Nutzer-Editor gelöscht.
    deleteButton.hidden = !character || Boolean(character.starter);
  }

  if (!dialog.open) dialog.showModal();

  // Der Editor existiert bereits im DOM und wird nur eingeblendet.
  // Deshalb nach dem Öffnen ausdrücklich den sichtbaren Dialog übersetzen.
  if (typeof translateInterface === "function") {
    setTimeout(() => translateInterface(dialog), 180);
  }
}

/* ---------- 18. CHARAKTER-VORSCHAU ---------- */

function updateCharacterPreview(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast("Bitte wähle eine Bilddatei aus.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    toast("Das Bild darf höchstens 2 MB groß sein.");
    return;
  }

  selectedImageFile = file;

  const reader = new FileReader();

  reader.onload = () => {
    const preview = $("previewAvatar");

    if (preview) {
      preview.innerHTML =
        `<img src="${reader.result}" alt="Bildvorschau">`;
    }
  };

  reader.readAsDataURL(file);
}

/* ---------- 19. CHARAKTER SPEICHERN ---------- */

async function saveCharacter(event) {
  event.preventDefault();

  if (!noirUser) {
    toast("Bitte melde dich zuerst an.");
    $("authDialog")?.showModal();
    return;
  }

  const name = $("charName")?.value.trim();

  if (!name) {
    toast("Bitte gib einen Namen ein.");
    return;
  }

  const existingId = $("editId")?.value;
  const existing = existingId
    ? getCharacterById(existingId)
    : null;

  const characterId = existing
    ? String(existing.local_id || existing.id)
    : makeId();

  if (existing && existing.owner_id !== noirUser.id && !isNoirAdmin) {
    toast("Du kannst nur deine eigenen Charaktere bearbeiten.");
    return;
  }

  const editingStarter = Boolean(existing?.starter);
  if (editingStarter && !isNoirAdmin) {
    toast("Nur der NOIR-Admin darf Standardcharaktere bearbeiten.");
    return;
  }

  const character = {
    ...(existing || {}),
    id: characterId,
    local_id: characterId,
    owner_id: editingStarter ? null : (existing?.owner_id || noirUser.id),
    name,
    category: $("charCategory")?.value || "Eigene",
    age: String($("charAge")?.value || "25"),
    personality: $("charPersonality")?.value.trim() || "",
    background: $("charBackground")?.value.trim() || "",
    greeting: $("charGreeting")?.value.trim() || "",
    gender: $("newCharGender")?.value || existing?.gender || "",
    introduction: $("newCharIntro")?.value.trim() || existing?.introduction || "",
    description: $("newCharDescription")?.value.trim() || existing?.description || "",
    htmlStyling: Boolean($("newCharHtml")?.checked),
    watermark: Boolean($("characterWatermark")?.checked),
    dynamicCover: Boolean($("characterDynamicCover")?.checked),
    is_public: Boolean($("charPublic")?.checked),
    avatar: existing?.avatar || "✨",
    image_url: existing?.image_url || existing?.image || null,
    updated_at: new Date().toISOString(),
    starter: editingStarter
  };

  try {
    if (selectedImageFile) {
      character.image_url = await uploadCharacterImage(
        selectedImageFile,
        characterId,
        editingStarter ? noirUser.id : character.owner_id
      );
    }

    if (editingStarter) {
      await saveDefaultCharacterToCloud(character);
    } else {
      await syncCharacterToCloud(character);
      const index = characters.findIndex((item) =>
        String(item.local_id || item.id) === characterId
      );
      if (index >= 0) characters[index] = character;
      else characters.push(character);
      saveCharacters();
    }

    $("editorDialog")?.close();

    selectedImageFile = null;

    renderCharacters();
    renderMyCharacters();
    renderProfile();

    toast("Charakter erfolgreich gespeichert.");
    return true;
  } catch (error) {
    console.error("NOIR Charakter speichern:", error);
    toast(error.message || "Charakter konnte nicht gespeichert werden.");
  }
}

/* ---------- 20. CHARAKTER LÖSCHEN ---------- */

async function deleteCharacter() {
  const characterId = $("editId")?.value;

  if (!characterId) return;

  const character = getCharacterById(characterId);

  if (!character) return;
  if (character.starter) {
    toast("NOIR-Standardcharaktere können hier nicht gelöscht werden.");
    return;
  }

  if (!noirUser || (character.owner_id !== noirUser.id && !isNoirAdmin)) {
    toast("Du kannst nur eigene Charaktere löschen.");
    return;
  }

  if (!confirm(`Möchtest du „${character.name}“ wirklich löschen?`)) {
    return;
  }

  try {
    if (character.cloudId) {
      const { error } = await supabaseClient
        .from("characters")
        .delete()
        .eq("id", character.cloudId)
        .eq("owner_id", character.owner_id);

      if (error) throw error;
    } else {
      const { error } = await supabaseClient
        .from("characters")
        .delete()
        .eq("owner_id", character.owner_id)
        .eq("local_id", characterId);

      if (error) throw error;
    }

    characters = characters.filter((item) =>
      String(item.local_id || item.id) !== String(characterId)
    );

    saveCharacters();
    $("editorDialog")?.close();

    renderCharacters();
    renderMyCharacters();
    toast("Charakter gelöscht.");
  } catch (error) {
    console.error("NOIR Charakter löschen:", error);
    toast("Charakter konnte nicht gelöscht werden.");
  }
}

/* ---------- 21. EDITOR-EVENTS ---------- */



function bindEditor() {
  if (editorInitialized) return;
  editorInitialized = true;

  // Bildvorschau
  $("avatarUpload")?.addEventListener("change", (event) => {
    updateCharacterPreview(event.target.files?.[0]);
  });

  // Charakter speichern
  $("editorForm")?.addEventListener("submit", saveCharacter);

  // Charakter löschen
  $("deleteChar")?.addEventListener("click", deleteCharacter);

  // Charakter-Editor schließen
  document.querySelectorAll(".closeEditor").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const dialog = $("editorDialog");
      if (dialog?.open) dialog.close();
    });
  });

  // Charakter erstellen
  $("createCharBtn")?.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  openCharacterEditor();
});

 // Inline-Erstellen: Modus, Zähler und Uploads
  document.querySelectorAll("[data-create-mode]").forEach(button => button.addEventListener("click", () => {
    const mode=button.dataset.createMode;
    document.querySelectorAll("[data-create-mode]").forEach(item=>{item.classList.toggle("active",item===button);item.setAttribute("aria-selected",String(item===button));});
    $("newStoryForm").hidden=mode!=="story"; $("newCharacterForm").hidden=mode!=="character";
    // Nach dem Einblenden auch lange Hinweistexte und Feld-Platzhalter
    // der aktiven Erstellungsmaske erneut übersetzen.
    if (Boolean(getActiveTranslationLanguage())) {
      setTimeout(() => translateInterface($("createView") || document.body), 100);
      setTimeout(() => translateInterface($("createView") || document.body), 550);
    }
  }));
  document.querySelectorAll(".creation-field input[maxlength], .creation-field textarea[maxlength]").forEach(field=>{
    const update=()=>{const counter=document.querySelector('[data-count-for="'+field.id+'"]');if(counter)counter.textContent=field.value.length.toLocaleString("de-DE")+" / "+Number(field.maxLength).toLocaleString("de-DE");};
    field.addEventListener("input",update);update();
  });
  ["characterCoverUpload","storyCoverUpload","characterReferenceUpload"].forEach(id=>$(id)?.addEventListener("change",event=>{
    const file=event.target.files?.[0];if(!file)return;
    if(!file.type.startsWith("image/")||file.size>2*1024*1024){toast("Bitte ein Bild bis maximal 2 MB auswählen.");event.target.value="";return;}
    if(id==="characterCoverUpload")selectedImageFile=file;
    event.target.closest("label")?.classList.add("has-file");
  }));
  $("characterIntroVideo")?.addEventListener("change",event=>{const file=event.target.files?.[0];if(file&&(!file.type.startsWith("video/")||file.size>50*1024*1024)){toast("Bitte ein Video bis maximal 50 MB auswählen.");event.target.value="";}});
  $("addStoryCharacter")?.addEventListener("click",()=>addStoryCharacterRow());
  $("importStoryCharacter")?.addEventListener("click",()=>$("storyCharacterImport")?.click());
  $("storyCharacterImport")?.addEventListener("change",async event=>{const file=event.target.files?.[0];if(!file)return;try{const data=JSON.parse(await file.text());(Array.isArray(data)?data:[data]).forEach(item=>addStoryCharacterRow(item));}catch{toast("Die JSON-Datei konnte nicht importiert werden.");}event.target.value="";});
  $("newStoryForm")?.addEventListener("submit",event=>{
    event.preventDefault();if(!noirUser){toast("Bitte melde dich zuerst an.");$("authDialog")?.showModal();return;}
    const entries=[...document.querySelectorAll(".story-character-entry")].map(row=>({name:row.querySelector(".story-character-name")?.value.trim()||"",description:row.querySelector(".story-character-details")?.value.trim()||""})).filter(item=>item.name&&item.description);
    if(entries.length<2){toast("Bitte füge mindestens 2 Charaktere mit Beschreibung hinzu.");return;}
    const story={id:makeId(),name:$("storyNameNew").value.trim(),background:$("storyBackgroundNew").value.trim(),characters:entries,introduction:$("storyIntroNew").value.trim(),description:$("storyIntroNew").value.trim(),greeting:$("storyOpeningNew").value.trim(),opening:$("storyOpeningNew").value.trim(),watermark:$("storyWatermark").checked,dynamicCover:$("storyDynamicCover").checked,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    stories.push(story);saveStories();renderStories();event.target.reset();$("storyCharactersList").innerHTML="";document.querySelectorAll('[data-count-for]').forEach(counter=>{const field=$(counter.dataset.countFor);if(field)counter.textContent="0 / "+Number(field.maxLength).toLocaleString("de-DE");});toast("Geschichte wurde gespeichert.");
  });
  $("newCharacterForm")?.addEventListener("submit",async event=>{
    event.preventDefault();if(!noirUser){toast("Bitte melde dich zuerst an.");$("authDialog")?.showModal();return;}
    $("charName").value=$("newCharName").value.trim();$("charCategory").value="Eigene";$("charAge").value="25";$("charPersonality").value=$("newCharDescription").value.trim();$("charBackground").value=$("newCharBackground").value.trim();$("charGreeting").value=$("newCharOpening").value.trim();$("charPublic").checked=true;$("editId").value="";
    const result=await saveCharacter({preventDefault(){}});
    const saved=characters.find(item=>String(item.id)===String(characters[characters.length-1]?.id));
    if(saved){saved.gender=$("newCharGender").value;saved.introduction=$("newCharIntro").value.trim();saved.htmlStyling=$("newCharHtml").checked;saved.watermark=$("characterWatermark").checked;saved.dynamicCover=$("characterDynamicCover").checked;saved.description=$("newCharDescription").value.trim();saveCharacters();}
    if(result!==false){event.target.reset();selectedImageFile=null;}
  });

  // Geschichte erstellen
  $("createStoryBtn")?.addEventListener("click", (event) => {
    event.preventDefault();

    const dialog = $("storyDialog");
    if (dialog && !dialog.open) dialog.showModal();
  });

  // Geschichten-Fenster schließen
  const storyDialog = $("storyDialog");

  storyDialog?.querySelectorAll(".close, [data-close-dialog]")
    .forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (storyDialog.open) {
          storyDialog.close();
        }
      }, true);
    });

  $("saveStoryBtn")?.addEventListener("click", saveStoryFromEditor);
}



/* ---------- 22. AUTHENTIFIZIERUNG ---------- */

function updateAuthUI() {
  const accountButton = $("accountBtn");

  if (accountButton) {
    accountButton.textContent = noirUser ? "👤" : "🔑";
    accountButton.title = noirUser
      ? "Mein Konto"
      : "Anmelden";
  }

  const status = $("authStatus");

  if (status) {
    status.textContent = noirUser
      ? `Angemeldet als ${noirUser.email || "Benutzer"}`
      : "Bitte melde dich an oder erstelle ein Konto.";
  }

  const signOutButton = $("signOutBtn");
  const settingsSignOutButton = $("settingsSignOutBtn");

  if (signOutButton) signOutButton.hidden = !noirUser;
  if (settingsSignOutButton) settingsSignOutButton.hidden = !noirUser;
}

let notificationRealtimeChannel = null;
let notificationRealtimeUserId = null;

function subscribeToNotificationUpdates() {
  if (!supabaseClient || !noirUser) return;
  if (notificationRealtimeUserId === noirUser.id && notificationRealtimeChannel) return;
  if (notificationRealtimeChannel) {
    supabaseClient.removeChannel(notificationRealtimeChannel);
    notificationRealtimeChannel = null;
  }
  notificationRealtimeUserId = noirUser.id;
  notificationRealtimeChannel = supabaseClient
    .channel("noir-notifications-" + noirUser.id)
    .on("postgres_changes", {
      event: "INSERT",
      schema: "public",
      table: "noir_admin_messages",
      filter: "recipient_user_id=eq." + noirUser.id
    }, () => {
      renderChatNotifications();
    })
    .subscribe();
}

async function afterLogin() {
  updateAuthUI();
  const accepted = await hasCurrentPrivacyAcceptance();
  if (!accepted) {
    showPrivacyGate();
    return;
  }

  privacyGateActive = false;
  document.body.classList.remove("privacy-required");
  $("app")?.classList.remove("privacy-locked");

  await refreshNoirAdminStatus();
  await refreshNoirWallet();
  await refreshNoirModelInfo();
  await renderAdminPanel();
  await loadDefaultCharactersFromCloud();
  await loadCloudCharacters();
  await loadCloudChats();

  renderCharacters();
  renderMyCharacters();
  renderChatList();
  renderProfile();
  subscribeToNotificationUpdates();
  renderChatNotifications();
  if (Boolean(getActiveTranslationLanguage())) {
    setTimeout(() => translateInterface(document.body), 250);
  }
}

async function signIn() {
  const status = $("authStatus");
  const showStatus = (message, isError = false) => {
    if (status) {
      status.textContent = message;
      status.style.color = isError ? "#ff9baf" : "#d8c5ff";
    }
  };

  try {
    showStatus("Anmeldung wird geprüft …");
    const email = $("authEmail")?.value.trim();
    const password = $("authPassword")?.value;

    if (!email || !password) {
      showStatus("Bitte gib deine E-Mail-Adresse und dein Passwort ein.", true);
      return;
    }
    if (!supabaseClient) {
      showStatus("Die Verbindung zum Anmeldeserver fehlt. Bitte lade NOIR neu.", true);
      return;
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      showStatus(error.message || "Anmeldung fehlgeschlagen.", true);
      return;
    }
    if (!data?.user) {
      showStatus("Es wurde kein Benutzerkonto zurückgegeben. Bitte erneut versuchen.", true);
      return;
    }

    noirUser = data.user;
    releaseMandatoryAuthGate();
    await afterLogin();
    toast("Du bist angemeldet.");
  } catch (error) {
    console.error("NOIR Anmeldung:", error);
    showStatus("Anmeldefehler: " + (error?.message || String(error)), true);
  }
}

async function signUp() {
  if (!supabaseClient) {
    toast("Supabase ist nicht verfügbar.");
    return;
  }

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

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (error) {
    toast(error.message);
    return;
  }

  if (data.user && !data.session) {
    toast("Bitte bestätige zuerst deine E-Mail-Adresse.");
  } else {
    noirUser = data.user;
    releaseMandatoryAuthGate();
    await afterLogin();
    toast("Konto erfolgreich erstellt.");
  }
}

async function signInWithGoogle() {
  if (!supabaseClient) {
    toast("Supabase ist nicht verfügbar.");
    return;
  }

  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.href.split("#")[0]
    }
  });

  if (error) toast(error.message);
}

// Funktionen explizit global bereitstellen, damit die Login-Schaltflächen sie
// auch dann erreichen, wenn die übrige Oberfläche noch nicht initialisiert ist.
window.signIn = signIn;
window.signUp = signUp;
window.signInWithGoogle = signInWithGoogle;

async function signOut() {
  if (!supabaseClient) return;

  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    toast(error.message);
    return;
  }

  noirUser = null;
  isNoirAdmin = false;
  noirWalletBalance = null;
  updateNoirWalletUI();
  privacyGateActive = false;
  $("privacyDialog")?.close();
  $("app")?.classList.remove("privacy-locked");
  document.body.classList.remove("privacy-required");

  updateAuthUI();
  renderCharacters();
  renderMyCharacters();
  renderChatList();
  renderProfile();

  $("settingsDialog")?.close();

  // Nach dem Abmelden bleibt die App bis zur erneuten Anmeldung gesperrt.
  updateAuthUI();
  showView("homeView");
  showMandatoryAuthGate();

  toast("Du wurdest abgemeldet.");
}

/* ---------- 23. AUTH INITIALISIEREN ---------- */

async function initializeAuth() {
  if (authInitialized) return;
  authInitialized = true;

  if (!supabaseClient) {
    updateAuthUI();
    showMandatoryAuthGate();
    return;
  }

  let data = null;
  try {
    // Ein hängender Auth-Aufruf darf den App-Start nicht dauerhaft blockieren.
    const sessionResult = await Promise.race([
      supabaseClient.auth.getSession(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Zeitüberschreitung beim Prüfen der Anmeldung")), 7000)
      )
    ]);
    data = sessionResult?.data || null;
    if (sessionResult?.error) {
      console.error("NOIR Auth:", sessionResult.error);
    }
  } catch (error) {
    console.error("NOIR Auth-Start:", error);
    noirUser = null;
    updateAuthUI();
    showMandatoryAuthGate();
    return;
  }

  noirUser = data?.session?.user || null;

  updateAuthUI();

  if (noirUser) {
    // Oberfläche sofort freigeben; Cloud-Daten danach laden.
    // So blockiert eine langsame Supabase-Abfrage nicht mehr den App-Start.
    releaseMandatoryAuthGate();
    afterLogin().catch((error) => {
      console.error("NOIR Hintergrund-Synchronisierung:", error);
      toast("Einige Inhalte konnten gerade nicht geladen werden. Bitte später erneut versuchen.");
    });
  }

  if (!authListenerInitialized) {
    authListenerInitialized = true;

    supabaseClient.auth.onAuthStateChange(
      (event, session) => {
        noirUser = session?.user || null;
        updateAuthUI();

        if (noirUser) {
          // Login-Dialog sofort schließen; keine Supabase-Abfragen
          // innerhalb des Auth-Callbacks ausführen.
          releaseMandatoryAuthGate();
        } else {
          showMandatoryAuthGate();
        }

        if (event === "SIGNED_IN" && noirUser) {
          // Supabase-Auth-Callbacks dürfen nicht auf weitere Supabase-
          // Aufrufe warten, sonst kann der internen Auth-Lock hängen bleiben.
          setTimeout(() => {
            afterLogin().catch(error => {
              console.error("NOIR Anmeldung – Nachbereitung:", error);
              toast("Du bist angemeldet. Einige Inhalte konnten nicht geladen werden.");
            });
          }, 0);
        }

        if (event === "SIGNED_OUT") {
          renderCharacters();
          renderMyCharacters();
          renderChatList();
          renderProfile();
        }
      }
    );
  }
}

/* ---------- 24. PROFIL ---------- */


/* ---------- NOIR PROFIL ---------- */

async function loadNoirProfile() {
  if (!noirUser) return null;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("user_id", noirUser.id)
    .maybeSingle();

  if (error) {
    console.error("Profil laden:", error);
    return null;
  }

  if (data) return data;

  const { data: created, error: insertError } = await supabaseClient
    .from("profiles")
    .insert({
      user_id: noirUser.id,
      display_name: noirUser.email?.split("@")[0] || "",
      bio: ""
    })
    .select()
    .single();

  if (insertError) {
    console.error("Profil erstellen:", insertError);
    return null;
  }

  return created;
}

async function renderProfile() {
  const content = $("profileContent");
  if (!content) return;

  if (!noirUser) {
    content.innerHTML = `
      <p>Du bist noch nicht angemeldet.</p>
      <button type="button" id="profileLoginBtn">
        Anmelden
      </button>
    `;

    $("profileLoginBtn")?.addEventListener("click", openProfileAuthPrompt);

    renderMyCharacters();
    return;
  }

  const profile = await loadNoirProfile();

  if (!profile) {
    content.innerHTML = "<p>Profil konnte nicht geladen werden.</p>";
    return;
  }

  // Adminstatus vor der Mitgliedschaftsanzeige sicher aus Supabase laden.
  // Dadurch kann ein früher Profil-Render nicht den vorläufigen Nutzerstatus anzeigen.
  await refreshNoirAdminStatus();

  $("profileName").textContent =
    profile.display_name || noirUser.email || "NOIR Nutzer";

  // Profilstatus: Admin hat Vorrang; zahlende Mitgliedschaften werden
  // nur bei einem ausdrücklich aktiven Abo als NOIR MITGLIED angezeigt.
  const membershipLabel = $("profileMembershipLabel");
  if (membershipLabel) {
    const meta = noirUser.user_metadata || {};
    const statusValues = [
      profile.subscription_status, profile.membership_status, profile.plan_status,
      meta.subscription_status, meta.membership_status, meta.noir_subscription_status
    ].map(value => String(value || "").toLowerCase());
    const activeFlags = [
      profile.subscription_active, profile.is_subscribed, profile.noir_member,
      meta.subscription_active, meta.is_subscribed, meta.noir_member
    ];
    const hasActiveSubscription =
      activeFlags.some(value => value === true || value === "true") ||
      statusValues.some(value => ["active", "trialing", "premium", "member", "aktiv"].includes(value));
    membershipLabel.textContent = isNoirAdmin
      ? "NOIR ADMIN"
      : hasActiveSubscription ? "NOIR MITGLIED" : "";
  }

  $("profileBio").textContent =
    profile.bio || "Noch keine Biografie vorhanden.";

  const profileMeta = noirUser.user_metadata || {};
  const avatarUrl = profileMeta.noir_avatar_url || "";
  const coverUrl = profileMeta.noir_cover_url || "";
  const avatarElement = $("profileAvatar");
  const coverElement = document.querySelector("#profileView .profile-cover");
  if (avatarElement) {
    avatarElement.innerHTML = avatarUrl
      ? '<img src="' + escapeHTML(avatarUrl) + '" alt="Profilbild">'
      : "✦";
  }
  if (coverElement) {
    coverElement.style.backgroundImage = coverUrl
      ? 'linear-gradient(0deg,var(--bg),transparent 75%), url("' + coverUrl.replace(/["\\]/g, "") + '")'
      : "";
    coverElement.style.backgroundSize = "cover";
    coverElement.style.backgroundPosition = "center";
  }

  content.innerHTML = `
    <div class="profile-info">
      <p><strong>E-Mail:</strong> ${escapeHTML(noirUser.email || "")}</p>
      <p><strong>Eigene Charaktere:</strong>
        ${characters.filter(item => item.owner_id === noirUser.id).length}
      </p>
    </div>
    <section class="noir-inbox"><h3>Nachrichten vom NOIR-Team</h3><div id="noirInboxList">Nachrichten werden geladen …</div></section>
  `;

  const inbox = $("noirInboxList");
  if (inbox) {
    const { data: inboxMessages, error: inboxError } = await supabaseClient
      .from("noir_admin_messages")
      .select("body, created_at")
      .eq("recipient_user_id", noirUser.id)
      .order("created_at", { ascending: false });
    inbox.replaceChildren();
    if (inboxError) {
      inbox.textContent = "Postfach ist noch nicht eingerichtet.";
    } else if (!inboxMessages?.length) {
      inbox.textContent = "Du hast noch keine Nachrichten.";
    } else {
      inboxMessages.forEach(message => {
        const article = document.createElement("article");
        const body = document.createElement("p");
        body.textContent = message.body;
        const date = document.createElement("small");
        date.textContent = new Date(message.created_at).toLocaleString("de-DE");
        article.append(body, date);
        inbox.appendChild(article);
      });
    }
  }

  renderMyCharacters();
}

function openProfileAuthPrompt() {
  if (noirUser) return false;
  const status = $("authStatus");
  if (status) {
    status.textContent = "Bitte melde dich an oder registriere dich, bevor du dein Profil erstellst.";
  }
  $("authDialog")?.showModal();
  return true;
}

async function editNoirProfile() {
  if (openProfileAuthPrompt()) return;

  const profile = await loadNoirProfile();
  if (!profile) return;

  $("profileDisplayName").value = profile.display_name || "";
  $("profileBioInput").value = profile.bio || "";

  const meta = noirUser.user_metadata || {};
  const avatarPreview = $("profileAvatarPreview");
  const coverPreview = $("profileCoverPreview");
  if (avatarPreview) {
    avatarPreview.innerHTML = meta.noir_avatar_url
      ? '<img src="' + escapeHTML(meta.noir_avatar_url) + '" alt="Profilbild">'
      : "✦";
  }
  if (coverPreview) {
    coverPreview.style.backgroundImage = meta.noir_cover_url
      ? 'linear-gradient(0deg,rgba(0,0,0,.35),rgba(0,0,0,.05)),url("' + meta.noir_cover_url.replace(/["\\]/g, "") + '")'
      : "";
    coverPreview.textContent = meta.noir_cover_url ? "" : "Titelbild auswählen";
  }

  $("profileDialog")?.showModal();
}

async function saveNoirProfile() {
  if (!noirUser) return;

  const displayName = $("profileDisplayName").value.trim();
  const bio = $("profileBioInput").value.trim();
  const selectedAvatar = $("profileAvatarUpload")?.files?.[0] || null;
  const selectedCover = $("profileCoverUpload")?.files?.[0] || null;
  const metadata = { ...(noirUser.user_metadata || {}) };

  async function uploadProfileImage(file, kind) {
    if (!file) return metadata[kind === "avatar" ? "noir_avatar_url" : "noir_cover_url"] || "";
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      throw new Error("Bitte ein Bild bis maximal 2 MB auswählen.");
    }
    const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = noirUser.id + "/profile/" + kind + "." + (extension || "jpg");
    const { error: uploadError } = await supabaseClient.storage
      .from("noir-characters")
      .upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data } = supabaseClient.storage.from("noir-characters").getPublicUrl(path);
    return data.publicUrl;
  }

  try {
    if (selectedAvatar) metadata.noir_avatar_url = await uploadProfileImage(selectedAvatar, "avatar");
    if (selectedCover) metadata.noir_cover_url = await uploadProfileImage(selectedCover, "cover");
    const { data: authData, error: metadataError } = await supabaseClient.auth.updateUser({ data: metadata });
    if (metadataError) throw metadataError;
    if (authData?.user) noirUser = authData.user;
  } catch (uploadError) {
    console.error("Profilbilder speichern:", uploadError);
    toast(uploadError.message || "Profilbilder konnten nicht gespeichert werden.");
    return;
  }

  const { error } = await supabaseClient
    .from("profiles")
    .upsert({
      user_id: noirUser.id,
      display_name: displayName,
      bio: bio,
      updated_at: new Date().toISOString()
    }, {
      onConflict: "user_id"
    });

  if (error) {
    console.error("Profil speichern:", error);
    toast("Profil konnte nicht gespeichert werden.");
    return;
  }

  $("profileDialog")?.close();

  await renderProfile();

  toast("Profil erfolgreich gespeichert!");
}

/* Profil-Buttons verbinden */

function bindProfile() {
  $("editProfileBtn")?.addEventListener("click", editNoirProfile);
  $("saveProfileBtn")?.addEventListener("click", saveNoirProfile);

  $("chooseProfileAvatar")?.addEventListener("click", () => $("profileAvatarUpload")?.click());
  $("chooseProfileCover")?.addEventListener("click", () => $("profileCoverUpload")?.click());

  function previewProfileImage(inputId, previewId, fileNameId, kind) {
    const input = $(inputId);
    input?.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
        toast("Bitte ein Bild bis maximal 2 MB auswählen.");
        input.value = "";
        return;
      }
      const preview = $(previewId);
      const fileName = $(fileNameId);
      const reader = new FileReader();
      reader.onload = () => {
        if (kind === "avatar" && preview) preview.innerHTML = '<img src="' + reader.result + '" alt="Profilbild-Vorschau">';
        if (kind === "cover" && preview) {
          preview.style.backgroundImage = 'linear-gradient(0deg,rgba(0,0,0,.35),rgba(0,0,0,.05)),url("' + reader.result + '")';
          preview.textContent = "";
        }
      };
      reader.readAsDataURL(file);
      if (fileName) fileName.textContent = file.name;
    });
  }
  previewProfileImage("profileAvatarUpload","profileAvatarPreview","profileAvatarFileName","avatar");
  previewProfileImage("profileCoverUpload","profileCoverPreview","profileCoverFileName","cover");

  $("feedAccountBtn")?.addEventListener("click", () => $("accountBtn")?.click());
  $("feedSettingsBtn")?.addEventListener("click", () => $("settingsBtn")?.click());

  const picker = $("profileEmojiPicker");
  const recentSection = $("recentEmojiSection");
  const recentList = $("recentEmojiList");

  let activeInput = null;

  const recentKey = "noir_recent_emojis";

  function getRecentEmojis() {
    try {
      return JSON.parse(localStorage.getItem(recentKey) || "[]");
    } catch {
      return [];
    }
  }

  function saveRecentEmoji(emoji) {
    const recentEmojis = [
      emoji,
      ...getRecentEmojis().filter(item => item !== emoji)
    ].slice(0, 20);

    localStorage.setItem(recentKey, JSON.stringify(recentEmojis));
    renderRecentEmojis();
  }

  function insertEmoji(emoji) {
    if (!activeInput) return;

    const start = activeInput.selectionStart ?? activeInput.value.length;
    const end = activeInput.selectionEnd ?? start;
    const value = activeInput.value;

    activeInput.value =
      value.slice(0, start) + emoji + value.slice(end);

    const cursor = start + emoji.length;

    activeInput.focus();
    activeInput.setSelectionRange(cursor, cursor);

    activeInput.dispatchEvent(
      new Event("input", { bubbles: true })
    );
  }

  function renderRecentEmojis() {
    if (!recentSection || !recentList) return;

    const emojis = getRecentEmojis();

    recentList.replaceChildren();
    recentSection.hidden = emojis.length === 0;

    emojis.forEach(emoji => {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = emoji;
      button.title = "Emoji erneut verwenden";

      button.addEventListener("click", () => {
        insertEmoji(emoji);
      });

      recentList.appendChild(button);
    });
  }

  document.querySelectorAll(".profile-emoji-toggle").forEach(button => {
    button.addEventListener("click", () => {
      const targetId = button.dataset.emojiTarget;
      activeInput = $(targetId);

      if (!activeInput || !picker) return;

      picker.hidden = !picker.hidden;

      if (recentSection) {
        recentSection.hidden =
          picker.hidden || getRecentEmojis().length === 0;
      }

      renderRecentEmojis();
    });
  });

  picker?.addEventListener("emoji-click", event => {
    if (!activeInput) return;

    const emoji = event.detail.unicode;

    saveRecentEmoji(emoji);
    insertEmoji(emoji);

    picker.hidden = true;

    if (recentSection) {
      recentSection.hidden = true;
    }
  });

  renderRecentEmojis();
}

/* ---------- 25. CHAT-EINSTELLUNGEN ---------- */

function getSettingsForCharacter(characterId) {
  const id = String(characterId);

  const defaults = {
    creativity: Number(globalSettings.creativity ?? 85),
    responseLength: globalSettings.responseLength || "normal",
    writingStyle: globalSettings.writingStyle || "Natürlich",
    maxWords: 220, autoResponseLength: true, relationshipEnabled: true, characterMessagesEnabled: false,
    memoryEnabled: true, storyEnabled: false, autoVideo: false, autoImages: false,
    narratorVoice: false, voiceAutoplay: false, videoSound: true,
    bubbleStyle: "classic", fontSize: 14, chatBackground: "default", streaming: false
  };
  chatSettings[id] = { ...defaults, ...(chatSettings[id] || {}) };
  // NOIR bleibt bei Medien strikt kostenlos: keine Bild-/Video-Requests.
  chatSettings[id].autoVideo = false;
  chatSettings[id].autoImages = false;
  return chatSettings[id];
}

let noirAdminCheckPromise = null;

async function refreshNoirAdminStatus() {
  if (!noirUser || !supabaseClient) {
    isNoirAdmin = false;
    return false;
  }

  const checkedUserId = noirUser.id;

  // Gleichzeitige Profil-/Login-Aufrufe teilen sich dieselbe Prüfung,
  // damit sich Adminstatus-Abfragen nicht gegenseitig überschreiben.
  if (noirAdminCheckPromise) return noirAdminCheckPromise;

  noirAdminCheckPromise = (async () => {
    let verifiedAdmin = false;

    try {
      // Primärprüfung direkt über den eigenen Admin-Datensatz.
      // Die SELECT-RLS-Policy erlaubt einem Nutzer nur den eigenen Eintrag.
      const { data, error } = await supabaseClient
        .from("noir_admins")
        .select("user_id")
        .eq("user_id", checkedUserId)
        .maybeSingle();

      if (error) throw error;
      verifiedAdmin = Boolean(data && String(data.user_id) === String(checkedUserId));
    } catch (tableError) {
      console.warn("NOIR Admin-Tabelle nicht direkt lesbar; RPC-Fallback:", tableError);

      try {
        const { data, error } = await supabaseClient.rpc("is_noir_admin");
        if (error) throw error;
        verifiedAdmin = data === true;
      } catch (rpcError) {
        console.error("NOIR Adminstatus konnte nicht geprüft werden:", rpcError);
        verifiedAdmin = false;
      }
    }

    // Keine Antwort einer alten Sitzung auf eine inzwischen andere Anmeldung anwenden.
    if (noirUser && String(noirUser.id) === String(checkedUserId)) {
      isNoirAdmin = verifiedAdmin;
      updateAuthUI();
    }

    return verifiedAdmin;
  })();

  try {
    return await noirAdminCheckPromise;
  } finally {
    noirAdminCheckPromise = null;
  }
}

async function renderAdminReports(panel) {
  const section = document.createElement("section");
  section.className = "admin-event-announcement";
  const title = document.createElement("h4");
  title.textContent = "Nutzermeldungen";
  const hint = document.createElement("p");
  hint.className = "settings-note";
  hint.textContent = "Hier siehst du zentral eingereichte Meldungen. Nur NOIR-Admins können sie lesen und bearbeiten.";
  section.append(title, hint);
  const list = document.createElement("div");
  list.className = "admin-character-list";
  list.textContent = "Meldungen werden geladen …";
  section.appendChild(list);
  panel.appendChild(section);

  const { data, error } = await supabaseClient
    .from("noir_reports")
    .select("id, reporter_user_id, chat_id, character_id, character_name, report_type, details, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    console.error("NOIR Meldungen laden:", error);
    list.textContent = "Meldungen konnten nicht geladen werden. Bitte prüfe die Supabase-Migration und Admin-Berechtigungen.";
    return;
  }
  list.replaceChildren();
  if (!data?.length) {
    list.textContent = "Aktuell liegen keine Meldungen vor.";
    return;
  }
  data.forEach(report => {
    const row = document.createElement("article");
    row.className = "admin-character-row";
    row.style.alignItems = "flex-start";
    row.style.flexDirection = "column";
    const heading = document.createElement("strong");
    heading.textContent = report.report_type || "Sonstige Meldung";
    const meta = document.createElement("small");
    meta.textContent = (report.character_name ? "Charakter: " + report.character_name + " · " : "") +
      new Date(report.created_at).toLocaleString() + " · Nutzer-ID: " + report.reporter_user_id;
    const details = document.createElement("p");
    details.textContent = report.details || "Keine zusätzliche Beschreibung.";
    const status = document.createElement("select");
    [["open","Offen"],["reviewing","In Prüfung"],["resolved","Erledigt"],["rejected","Abgewiesen"]].forEach(([value,label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      status.appendChild(option);
    });
    status.value = report.status || "open";
    status.addEventListener("change", async () => {
      status.disabled = true;
      const { error: updateError } = await supabaseClient
        .from("noir_reports")
        .update({ status: status.value, reviewed_at: new Date().toISOString(), reviewed_by: noirUser.id })
        .eq("id", report.id);
      status.disabled = false;
      if (updateError) {
        console.error("NOIR Meldungsstatus:", updateError);
        toast("Status konnte nicht gespeichert werden.");
        return;
      }
      toast("Meldungsstatus aktualisiert.");
    });
    row.append(heading, meta, details, status);
    list.appendChild(row);
  });
}


/* ---------- NOIR COINS & WALLET ---------- */
let noirWalletBalance = null;
let noirCurrentModelName = "NOIR Standard";
let noirCurrentModelCostText = "2 Coins je Antwort";
let noirAvailableModels = [];
let noirSelectedModelSlug = loadJSON("noir_selected_model", "noir-standard");

function getSelectedNoirModel() {
  return noirAvailableModels.find(model => model.slug === noirSelectedModelSlug)
    || noirAvailableModels.find(model => model.is_default)
    || null;
}

function renderNoirModelPicker() {
  const select = $("noirModelSelect");
  if (!select) return;
  const selected = getSelectedNoirModel();
  select.replaceChildren();
  noirAvailableModels.forEach(model => {
    const option = document.createElement("option");
    option.value = model.slug;
    const cost = model.price_mode === "token_usage"
      ? Number(model.min_cost) + " Coins / 10.000 Tokens"
      : (Number(model.min_cost) === Number(model.max_cost) ? Number(model.min_cost) + " Coins" : Number(model.min_cost) + "–" + Number(model.max_cost) + " Coins");
    option.textContent = model.display_name + " · " + cost;
    select.appendChild(option);
  });
  if (selected) {
    select.value = selected.slug;
    noirSelectedModelSlug = selected.slug;
  }
  select.disabled = noirAvailableModels.length < 2;
  select.onchange = () => {
    noirSelectedModelSlug = select.value;
    saveJSON("noir_selected_model", noirSelectedModelSlug);
    const model = getSelectedNoirModel();
    if (model) {
      noirCurrentModelName = model.display_name;
      noirCurrentModelCostText = model.price_mode === "token_usage"
        ? Number(model.min_cost) + " Coins je 10.000 Tokens"
        : (Number(model.min_cost) === Number(model.max_cost) ? Number(model.min_cost) + " Coins je Antwort" : Number(model.min_cost) + "–" + Number(model.max_cost) + " Coins je Antwort");
      updateNoirWalletUI();
    }
  };
}

function updateNoirWalletUI() {
  const value = noirWalletBalance === null ? "—" : String(noirWalletBalance);
  const profileBalance = $("noirWalletBalance");
  const chatBalance = $("chatCoinBalance");
  if (profileBalance) profileBalance.textContent = value + " ✦";
  const walletPageBalance = $("noirWalletPageBalance");
  if (walletPageBalance) walletPageBalance.textContent = value + " ✦";
  if (chatBalance) {
    chatBalance.textContent = "Guthaben: " + value + " ✦";
    chatBalance.closest(".noir-chat-wallet-row")?.classList.toggle("is-low", noirWalletBalance !== null && noirWalletBalance <= 20);
  }
  const modelInfo = $("chatModelInfo");
  if (modelInfo) modelInfo.textContent = noirCurrentModelName + " · " + noirCurrentModelCostText;
}

async function refreshNoirWallet() {
  if (!noirUser || !supabaseClient) {
    noirWalletBalance = null;
    updateNoirWalletUI();
    return null;
  }
  const { data, error } = await supabaseClient
    .from("noir_wallets")
    .select("balance")
    .eq("user_id", noirUser.id)
    .maybeSingle();
  if (error) {
    console.error("NOIR Wallet:", error);
    return null;
  }
  noirWalletBalance = Number(data?.balance ?? 0);
  const history = await supabaseClient
    .from("noir_coin_transactions")
    .select("transaction_type, amount, description, created_at")
    .eq("user_id", noirUser.id)
    .order("created_at", { ascending: false })
    .limit(100);
  const formatCoinDate = value => new Date(value).toLocaleString("de-AT", {
    day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit"
  });
  const renderCoinRows = (box, items, compact=false) => {
    if (!box) return;
    box.replaceChildren();
    if (history.error) { box.textContent = "Transaktionsverlauf momentan nicht verfügbar."; return; }
    if (!items?.length) { box.textContent = "Noch keine Coin-Bewegungen."; return; }
    items.forEach(item => {
      const line = document.createElement("article");
      line.className = "noir-coin-history-row" + (compact ? " compact" : "");
      const details = document.createElement("div");
      details.className = "noir-coin-history-details";
      const label = document.createElement("strong");
      label.textContent = item.description || (item.transaction_type === "starter_bonus" ? "Startguthaben" : "Coin-Bewegung");
      const date = document.createElement("small");
      date.textContent = formatCoinDate(item.created_at);
      details.append(label, date);
      const amount = document.createElement("strong");
      amount.className = Number(item.amount) >= 0 ? "positive" : "negative";
      amount.textContent = (Number(item.amount) > 0 ? "+" : "") + String(item.amount) + " ✦";
      line.append(details, amount);
      box.appendChild(line);
    });
  };
  renderCoinRows($("noirCoinHistory"), history.data?.slice(0,5), true);
  renderCoinRows($("noirWalletTransactions"), history.data, false);
  const transactionCount = $("noirTransactionCount");
  if (transactionCount) transactionCount.textContent = history.error ? "—" : String(history.data?.length || 0) + " Buchungen";
  const walletPageBalance = $("noirWalletPageBalance");
  if (walletPageBalance) walletPageBalance.textContent = String(noirWalletBalance) + " ✦";
  updateNoirWalletUI();
  return noirWalletBalance;
}


function formatNoirEuro(cents) {
  return new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR" }).format(Number(cents || 0) / 100);
}

async function renderNoirShop() {
  const container = $("noirShopProducts");
  const status = $("noirShopStatus");
  if (!container) return;
  container.replaceChildren();
  if (!noirUser || !supabaseClient) {
    if (status) status.textContent = "Bitte melde dich an, um Coin-Pakete zu kaufen.";
    return;
  }
  if (status) status.textContent = "Coin-Pakete werden geladen …";
  const { data, error } = await supabaseClient
    .from("noir_shop_products")
    .select("sku,title,description,price_cents,coin_amount,sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("NOIR Shop:", error);
    if (status) status.textContent = "Der Shop konnte gerade nicht geladen werden. Bitte versuche es später erneut.";
    return;
  }
  if (!data?.length) {
    if (status) status.textContent = "Aktuell sind keine Coin-Pakete verfügbar.";
    return;
  }
  if (status) status.textContent = "Wähle ein Coin-Paket. Die Zahlung wird sicher über Stripe abgewickelt.";
  data.forEach(product => {
    const card = document.createElement("article");
    card.className = "noir-shop-product";
    if (product.sku === "coins_700") card.classList.add("featured");
    const name = document.createElement("h3");
    name.textContent = product.title || "NOIR Coins";
    const coins = document.createElement("strong");
    coins.className = "noir-shop-coins";
    coins.textContent = Number(product.coin_amount).toLocaleString("de-AT") + " Coins";
    const description = document.createElement("p");
    description.textContent = product.description || "NOIR Coin-Guthaben";
    const price = document.createElement("div");
    price.className = "noir-shop-price";
    price.textContent = formatNoirEuro(product.price_cents);
    const buy = document.createElement("button");
    buy.type = "button";
    buy.className = "primary-btn noir-shop-buy";
    buy.textContent = "Jetzt kaufen";
    buy.addEventListener("click", () => startNoirCheckout(product.sku, buy));
    card.append(name, coins, description, price, buy);
    container.appendChild(card);
  });
}

async function startNoirCheckout(sku, button) {
  if (!noirUser || !supabaseClient) {
    showMandatoryAuthGate();
    return;
  }
  const original = button?.textContent || "Jetzt kaufen";
  if (button) { button.disabled = true; button.textContent = "Weiter zu Stripe …"; }
  const status = $("noirShopStatus");
  if (status) status.textContent = "Sichere Verbindung zu Stripe wird hergestellt …";
  try {
    const { data, error } = await supabaseClient.functions.invoke("noir-create-checkout", {
      body: { sku }
    });
    if (error) throw error;
    const checkoutUrl = data?.url || data?.checkout_url;
    if (typeof checkoutUrl !== "string") throw new Error("Stripe hat keinen Checkout-Link zurückgegeben.");
    const parsed = new URL(checkoutUrl);
    if (parsed.protocol !== "https:" || parsed.hostname !== "checkout.stripe.com") {
      throw new Error("Ungültiger Stripe-Checkout-Link.");
    }
    window.location.assign(parsed.href);
  } catch (error) {
    console.error("NOIR Stripe Checkout:", error);
    toast(error?.message || "Der Kauf konnte nicht gestartet werden.");
    if (status) status.textContent = "Der Checkout konnte nicht gestartet werden. Bitte versuche es erneut.";
    if (button) { button.disabled = false; button.textContent = original; }
  }
}


async function renderNoirSubscriptions() {
  const container = $("noirSubscriptionPlans");
  const status = $("noirSubscriptionStatus");
  if (!container) return;
  container.replaceChildren();
  if (!noirUser || !supabaseClient) {
    if (status) status.textContent = "Bitte melde dich an, um Mitgliedschaften anzusehen.";
    return;
  }
  if (status) status.textContent = "Mitgliedschaften werden geladen …";
  try {
    const [{ data: plans, error: planError }, { data: activeRows, error: subError }] = await Promise.all([
      supabaseClient.from("noir_subscription_plans")
        .select("slug,name,description,monthly_price_cents,monthly_bonus_coins,benefits,sort_order")
        .eq("is_active", true).order("sort_order", { ascending: true }),
      supabaseClient.from("noir_subscriptions")
        .select("plan_slug,status,current_period_end,cancel_at_period_end")
        .in("status", ["active", "trialing", "past_due"])
        .order("created_at", { ascending: false }).limit(1)
    ]);
    if (planError) throw planError;
    if (subError) throw subError;
    const active = activeRows?.[0] || null;
    if (status) status.textContent = active
      ? "Aktuelle Mitgliedschaft: NOIR " + active.plan_slug.toUpperCase() + " · " + active.status
      : "Wähle deine Mitgliedschaft. Die Zahlung und Verlängerung laufen sicher über Stripe.";
    if (active) {
      const manage = document.createElement("button");
      manage.type = "button";
      manage.className = "secondary-btn noir-subscription-manage";
      manage.textContent = "Abonnement verwalten / kündigen";
      manage.addEventListener("click", startNoirCustomerPortal);
      container.append(manage);
    }
    (plans || []).forEach(plan => {
      const card = document.createElement("article");
      card.className = "noir-subscription-card noir-sub-" + plan.slug;
      if (plan.slug === "plus") card.classList.add("featured");
      const heading = document.createElement("div");
      heading.className = "noir-subscription-heading";
      const name = document.createElement("h3");
      name.textContent = plan.name;
      heading.append(name);
      if (plan.slug === "plus") {
        const tag = document.createElement("span");
        tag.className = "noir-subscription-tag";
        tag.textContent = "Beliebt";
        heading.append(tag);
      } else if (plan.slug === "ultimate") {
        const tag = document.createElement("span");
        tag.className = "noir-subscription-tag";
        tag.textContent = "Exklusiv";
        heading.append(tag);
      }
      const price = document.createElement("div");
      price.className = "noir-subscription-price";
      price.textContent = plan.monthly_price_cents === 0
        ? "0 €"
        : formatNoirEuro(plan.monthly_price_cents) + " / Monat";
      const bonus = document.createElement("p");
      bonus.className = "noir-subscription-bonus";
      bonus.textContent = plan.monthly_bonus_coins
        ? Number(plan.monthly_bonus_coins).toLocaleString("de-AT") + " Bonus-Coins jeden Monat"
        : "100 Start-Coins einmalig";
      const list = document.createElement("ul");
      list.className = "noir-subscription-benefits";
      (Array.isArray(plan.benefits) ? plan.benefits : []).forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        list.append(li);
      });
      card.append(heading, price, bonus, list);
      if (plan.slug !== "free") {
        const buy = document.createElement("button");
        buy.type = "button";
        buy.className = "primary-btn noir-subscription-buy";
        buy.textContent = active?.plan_slug === plan.slug ? "Dein aktuelles Abo" : "Abo auswählen";
        buy.disabled = Boolean(active);
        buy.addEventListener("click", () => startNoirSubscriptionCheckout(plan.slug, buy));
        card.append(buy);
      } else {
        const free = document.createElement("div");
        free.className = "noir-subscription-current";
        free.textContent = active ? "Kostenlose Stufe" : "Kostenlos verfügbar";
        card.append(free);
      }
      container.append(card);
    });
    if (status && !plans?.length) status.textContent = "Aktuell sind keine Mitgliedschaften verfügbar.";
  } catch (error) {
    console.error("NOIR Mitgliedschaften:", error);
    if (status) status.textContent = "Mitgliedschaften konnten nicht geladen werden. Bitte später erneut versuchen.";
  }
}

async function startNoirCustomerPortal() {
  try {
    const { data, error } = await supabaseClient.functions.invoke("noir-create-customer-portal", { body: {} });
    if (error) throw error;
    const url = data?.url;
    if (typeof url !== "string") throw new Error(data?.error || "Stripe hat keinen Verwaltungslink zurückgegeben.");
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.hostname !== "billing.stripe.com") throw new Error("Ungültiger Stripe-Verwaltungslink.");
    window.location.assign(parsed.href);
  } catch (error) {
    console.error("NOIR Abo-Verwaltung:", error);
    toast(error?.message || "Die Abo-Verwaltung konnte nicht geöffnet werden.");
  }
}
async function startNoirSubscriptionCheckout(planSlug, button) {
  if (!noirUser || !supabaseClient) {
    showMandatoryAuthGate();
    return;
  }
  const oldText = button?.textContent || "Abo auswählen";
  if (button) { button.disabled = true; button.textContent = "Weiter zu Stripe …"; }
  try {
    const { data, error } = await supabaseClient.functions.invoke("noir-create-subscription-checkout", {
      body: { plan_slug: planSlug }
    });
    if (error) throw error;
    const checkoutUrl = data?.url;
    if (typeof checkoutUrl !== "string") throw new Error(data?.error || "Stripe hat keinen Checkout-Link zurückgegeben.");
    const parsed = new URL(checkoutUrl);
    if (parsed.protocol !== "https:" || parsed.hostname !== "checkout.stripe.com") {
      throw new Error("Ungültiger Stripe-Checkout-Link.");
    }
    window.location.assign(parsed.href);
  } catch (error) {
    console.error("NOIR Abo Checkout:", error);
    toast(error?.message || "Das Abonnement konnte nicht gestartet werden.");
    if (button) { button.disabled = false; button.textContent = oldText; }
  }
}

async function refreshNoirModelInfo() {
  if (!noirUser || !supabaseClient) return;
  const { data, error } = await supabaseClient
    .from("noir_ai_models")
    .select("slug,display_name,description,min_cost,max_cost,price_mode,is_active,is_default,sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("NOIR Modellliste:", error);
    return;
  }
  noirAvailableModels = Array.isArray(data) ? data : [];
  if (!noirAvailableModels.length) return;
  if (!noirAvailableModels.some(model => model.slug === noirSelectedModelSlug)) {
    noirSelectedModelSlug = noirAvailableModels.find(model => model.is_default)?.slug || noirAvailableModels[0].slug;
    saveJSON("noir_selected_model", noirSelectedModelSlug);
  }
  const selected = getSelectedNoirModel();
  if (selected) {
    noirCurrentModelName = selected.display_name || "NOIR KI";
    noirCurrentModelCostText = selected.price_mode === "token_usage"
      ? Number(selected.min_cost) + " Coins je 10.000 Tokens"
      : (Number(selected.min_cost) === Number(selected.max_cost) ? Number(selected.min_cost) + " Coins je Antwort" : Number(selected.min_cost) + "–" + Number(selected.max_cost) + " Coins je Antwort");
  }
  renderNoirModelPicker();
  updateNoirWalletUI();
}

async function renderAdminModels(panel) {
  const section = document.createElement("section");
  section.className = "admin-event-announcement noir-model-admin";
  const heading = document.createElement("h4");
  heading.textContent = "KI-Modelle & Coin-Preise";
  const hint = document.createElement("p");
  hint.className = "settings-note";
  hint.textContent = "Nur der Admin bestimmt aktive Groq-Modelle und Coin-Raten. Bei Token-Modellen gilt die Rate je 10.000 tatsächlich verbrauchter Tokens; Bilder und Videos erhalten später eigene Festpreise."
  const list = document.createElement("div");
  list.className = "admin-character-list";
  list.textContent = "Modelle werden geladen …";
  section.append(heading, hint, list);
  panel.appendChild(section);

  const { data: models, error } = await supabaseClient
    .from("noir_ai_models")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    list.textContent = "KI-Modelle konnten nicht geladen werden. Bitte prüfe die Supabase-Berechtigungen.";
    console.error("NOIR Modelle:", error);
    return;
  }
  list.replaceChildren();

  (models || []).forEach(model => {
    const row = document.createElement("article");
    row.className = "noir-model-admin-row";
    const name = document.createElement("input");
    name.value = model.display_name || "";
    name.maxLength = 60;
    name.setAttribute("aria-label", "Modellname");
    const slug = document.createElement("input");
    slug.value = model.slug || "";
    slug.maxLength = 60;
    slug.disabled = true;
    slug.setAttribute("aria-label", "Modellkennung");
    const providerModel = document.createElement("input");
    providerModel.value = model.provider_model_id || "";
    providerModel.placeholder = "Groq-Modellkennung, z. B. qwen/qwen3.8-27b";
    providerModel.setAttribute("aria-label", "Groq-Modellkennung");
    const costRow = document.createElement("div");
    costRow.className = "noir-model-cost-row";
    const min = document.createElement("input");
    min.type = "number"; min.min = "1"; min.max = "100"; min.value = String(model.min_cost);
    min.setAttribute("aria-label", "Coin-Rate je 10.000 Tokens oder Mindestpreis");
    const max = document.createElement("input");
    max.type = "number"; max.min = "0"; max.max = "100"; max.value = String(model.max_cost);
    max.setAttribute("aria-label", "Maximalpreis (bei Tokenmodellen gleich der Rate)");
    costRow.append(min, max);
    const mode = document.createElement("select");
    [["fixed","Fester Preis"],["response_length","Preis nach Antwortlänge"],["token_usage","Tokens: Coins je 10.000 Tokens"]].forEach(([v,l]) => {
      const option = document.createElement("option"); option.value=v; option.textContent=l; mode.appendChild(option);
    });
    mode.value = model.price_mode || "fixed";
    const toggles = document.createElement("div");
    toggles.className = "noir-model-toggles";
    const activeLabel = document.createElement("label");
    const active = document.createElement("input"); active.type="checkbox"; active.checked=Boolean(model.is_active);
    activeLabel.append(active, document.createTextNode(" Aktiv"));
    const defaultLabel = document.createElement("label");
    const isDefault = document.createElement("input"); isDefault.type="radio"; isDefault.name="noirDefaultModel"; isDefault.checked=Boolean(model.is_default);
    defaultLabel.append(isDefault, document.createTextNode(" Standardmodell"));
    toggles.append(activeLabel, defaultLabel);
    const save = document.createElement("button");
    save.type="button"; save.className="primary-btn"; save.textContent="Speichern";
    save.addEventListener("click", async () => {
      const minCost = Number(min.value), maxCost = Number(max.value);
      if (!name.value.trim() || !providerModel.value.trim() || !Number.isInteger(minCost) || !Number.isInteger(maxCost) || minCost < 1 || maxCost < minCost || maxCost > 100) {
        toast("Bitte prüfe Modellname, Groq-Modellkennung und Coin-Preise.");
        return;
      }
      if (isDefault.checked && !active.checked) { toast("Das Standardmodell muss auch aktiviert sein."); return; }
      if (model.is_default && !isDefault.checked) { toast("Bitte aktiviere zuerst ein anderes Standardmodell."); return; }
      if (isDefault.checked) {
        const { error: clearError } = await supabaseClient.from("noir_ai_models").update({is_default:false}).neq("slug", model.slug);
        if (clearError) { toast("Standardmodell konnte nicht geändert werden."); return; }
      }
      save.disabled=true; save.textContent="Speichert …";
      const { error: saveError } = await supabaseClient.from("noir_ai_models").update({
        display_name:name.value.trim(),
        provider_model_id:providerModel.value.trim(),
        min_cost:minCost,
        max_cost:maxCost,
        price_mode:mode.value,
        is_active:active.checked,
        is_default:isDefault.checked,
        updated_at:new Date().toISOString()
      }).eq("slug", model.slug);
      save.disabled=false; save.textContent="Speichern";
      if (saveError) { console.error(saveError); toast("Modell konnte nicht gespeichert werden."); return; }
      toast("KI-Modell gespeichert.");
      await refreshNoirModelInfo();
      await renderAdminPanel();
    });
    row.append(name, slug, providerModel, costRow, mode, toggles, save);
    list.appendChild(row);
  });

  const addTitle = document.createElement("h5");
  addTitle.textContent = "Weiteres Modell hinzufügen";
  const addName = document.createElement("input"); addName.placeholder="Anzeigename, z. B. NOIR Pro"; addName.maxLength=60;
  const addSlug = document.createElement("input"); addSlug.placeholder="Eindeutige Kennung, z. B. noir-pro"; addSlug.maxLength=60;
  const addProvider = document.createElement("input"); addProvider.placeholder="Groq-Modellkennung, z. B. llama-…";
  const addMin = document.createElement("input"); addMin.type="number"; addMin.min="1"; addMin.max="100"; addMin.value="2"; addMin.placeholder="Mindestkosten";
  const addMax = document.createElement("input"); addMax.type="number"; addMax.min="0"; addMax.max="100"; addMax.value="2"; addMax.placeholder="Maximalkosten";
  const addButton = document.createElement("button"); addButton.type="button"; addButton.className="secondary-btn"; addButton.textContent="Modell anlegen";
  addButton.addEventListener("click", async () => {
    const slugValue=addSlug.value.trim().toLowerCase(), minValue=Number(addMin.value), maxValue=Number(addMax.value);
    if (!/^[a-z0-9-]{2,60}$/.test(slugValue) || !addName.value.trim() || !addProvider.value.trim() || minValue<2 || maxValue<minValue || maxValue>100) {
      toast("Bitte fülle alle Modellfelder korrekt aus."); return;
    }
    addButton.disabled=true;
    const { error: insertError } = await supabaseClient.from("noir_ai_models").insert({
      slug:slugValue, display_name:addName.value.trim(), provider:"groq",
      provider_model_id:addProvider.value.trim(), min_cost:minValue, max_cost:maxValue,
      price_mode:minValue===maxValue?"fixed":"response_length", is_active:false, is_default:false,
      sort_order: (models?.length || 0)+10
    });
    addButton.disabled=false;
    if (insertError) { console.error(insertError); toast("Modell konnte nicht angelegt werden."); return; }
    toast("Modell angelegt. Du kannst es jetzt konfigurieren und aktivieren.");
    await renderAdminPanel();
  });
  section.append(addTitle, addName, addSlug, addProvider, costRowForNewModel(addMin, addMax), addButton);
}

function costRowForNewModel(minInput, maxInput) {
  const row = document.createElement("div");
  row.className = "noir-model-cost-row";
  row.append(minInput, maxInput);
  return row;
}

async function renderAdminPanel() {
  const panel = $("adminSettings");
  if (!panel) return;
  panel.replaceChildren();
  if (!isNoirAdmin) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const heading = document.createElement("h3");
  heading.textContent = "Admin-Verwaltung";
  const hint = document.createElement("p");
  hint.className = "settings-note";
  hint.textContent = "Du kannst alle Charaktere verwalten, Meldungen prüfen und Nutzern private Mitteilungen senden.";
  panel.append(heading, hint);
  await renderAdminModels(panel);
  await renderAdminReports(panel);

  const starterTitle = document.createElement("h4");
  starterTitle.textContent = "NOIR-Standardcharaktere";
  panel.appendChild(starterTitle);
  const starterHint = document.createElement("p");
  starterHint.className = "settings-note";
  starterHint.textContent = "Diese Änderungen gelten für alle Nutzer der App.";
  panel.appendChild(starterHint);
  const starterList = document.createElement("div");
  starterList.className = "admin-character-list";
  defaultCharacters.forEach(character => {
    const row = document.createElement("div");
    row.className = "admin-character-row";
    const name = document.createElement("span");
    name.className = "noir-no-translate";
    name.textContent = character.name + " (NOIR-Standard)";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Bearbeiten";
    edit.addEventListener("click", () => {
      $("settingsDialog")?.close();
      openCharacterEditor(character.id);
    });
    row.append(name, edit);
    starterList.appendChild(row);
  });
  panel.appendChild(starterList);

  const charactersTitle = document.createElement("h4");
  charactersTitle.textContent = "Alle Nutzercharaktere";
  panel.appendChild(charactersTitle);
  const list = document.createElement("div");
  list.className = "admin-character-list";
  characters.filter(item => item.owner_id).forEach(character => {
    const row = document.createElement("div");
    row.className = "admin-character-row";
    const name = document.createElement("span");
    name.className = "noir-no-translate";
    name.textContent = character.name + (character.owner_id === noirUser.id ? " (dein Charakter)" : " (Nutzercharakter)");
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Bearbeiten";
    edit.addEventListener("click", () => {
      $("settingsDialog")?.close();
      openCharacterEditor(character.local_id || character.id);
    });
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "Löschen";
    del.addEventListener("click", async () => {
      if (!confirm("Diesen Charakter wirklich löschen?")) return;
      $("editId").value = String(character.local_id || character.id);
      await deleteCharacter();
      renderAdminPanel();
    });
    row.append(name, edit, del);
    list.appendChild(row);
  });
  panel.append(charactersTitle, list);

  const usersTitle = document.createElement("h4");
  usersTitle.textContent = "Nutzern schreiben";
  panel.appendChild(usersTitle);
  const { data: profiles, error } = await supabaseClient
    .from("profiles")
    .select("user_id, display_name")
    .order("display_name", { ascending: true });
  if (error) {
    const warning = document.createElement("p");
    warning.className = "settings-note";
    warning.textContent = "Nutzerliste nicht verfügbar. Bitte prüfe die Admin-RLS-Migration in Supabase.";
    panel.appendChild(warning);
    return;
  }
  const eventSection = document.createElement("section");
  eventSection.className = "admin-event-announcement";
  const eventTitle = document.createElement("h4");
  eventTitle.textContent = "Event ankündigen";
  const eventHint = document.createElement("p");
  eventHint.className = "settings-note";
  eventHint.textContent = "Veröffentliche eine Ankündigung. Sie erscheint bei allen Nutzern unter Benachrichtigungen.";
  const eventMessage = document.createElement("textarea");
  eventMessage.id = "adminEventAnnouncement";
  eventMessage.rows = 4;
  eventMessage.maxLength = 2000;
  eventMessage.placeholder = "Schreibe hier deine Event-Ankündigung …";
  const publishEvent = document.createElement("button");
  publishEvent.type = "button";
  publishEvent.className = "primary-btn";
  publishEvent.textContent = "Event an alle Nutzer senden";
  publishEvent.addEventListener("click", async () => {
    const body = eventMessage.value.trim();
    if (!body) return toast("Bitte schreibe zuerst eine Event-Ankündigung.");
    const recipients = (profiles || []).filter(profile => profile.user_id !== noirUser.id);
    if (!recipients.length) return toast("Es gibt noch keine weiteren Nutzer.");
    publishEvent.disabled = true;
    publishEvent.textContent = "Wird gesendet …";
    const rows = recipients.map(profile => ({
      sender_user_id: noirUser.id,
      recipient_user_id: profile.user_id,
      body: "[NOIR_EVENT_NOTIFICATION]\n" + body
    }));
    const { error: eventError } = await supabaseClient.from("noir_admin_messages").insert(rows);
    publishEvent.disabled = false;
    publishEvent.textContent = "Event an alle Nutzer senden";
    if (eventError) {
      console.error("NOIR Event-Ankündigung:", eventError);
      toast("Event konnte nicht gesendet werden. Prüfe die Admin-Berechtigungen.");
      return;
    }
    eventMessage.value = "";
    toast("Event-Ankündigung wurde an alle Nutzer gesendet.");
  });
  eventSection.append(eventTitle, eventHint, eventMessage, publishEvent);
  panel.appendChild(eventSection);

  const noticeSection = document.createElement("section");
  noticeSection.className = "admin-event-announcement";
  const noticeTitle = document.createElement("h4");
  noticeTitle.textContent = "App-Benachrichtigung senden";
  const noticeHint = document.createElement("p");
  noticeHint.className = "settings-note";
  noticeHint.textContent = "Sende einen wichtigen Hinweis oder ein Update direkt an alle Nutzer. Die Nachricht erscheint in der App unter Benachrichtigungen.";
  const noticeSubject = document.createElement("input");
  noticeSubject.type = "text";
  noticeSubject.maxLength = 100;
  noticeSubject.placeholder = "Titel der Benachrichtigung";
  const noticeMessage = document.createElement("textarea");
  noticeMessage.rows = 4;
  noticeMessage.maxLength = 2000;
  noticeMessage.placeholder = "Schreibe hier deine Mitteilung …";
  const publishNotice = document.createElement("button");
  publishNotice.type = "button";
  publishNotice.className = "primary-btn";
  publishNotice.textContent = "Benachrichtigung an alle senden";
  publishNotice.addEventListener("click", async () => {
    const subject = noticeSubject.value.trim();
    const body = noticeMessage.value.trim();
    if (!subject || !body) return toast("Bitte gib einen Titel und eine Nachricht ein.");
    const recipients = (profiles || []).filter(profile => profile.user_id !== noirUser.id);
    if (!recipients.length) return toast("Es gibt noch keine weiteren Nutzer.");
    publishNotice.disabled = true;
    publishNotice.textContent = "Wird gesendet …";
    const rows = recipients.map(profile => ({
      sender_user_id: noirUser.id,
      recipient_user_id: profile.user_id,
      body: "[📢 APP-BENACHRICHTIGUNG] " + subject + "\n" + body
    }));
    const { error: noticeError } = await supabaseClient.from("noir_admin_messages").insert(rows);
    publishNotice.disabled = false;
    publishNotice.textContent = "Benachrichtigung an alle senden";
    if (noticeError) {
      console.error("NOIR App-Benachrichtigung:", noticeError);
      toast("Benachrichtigung konnte nicht gesendet werden. Prüfe die Admin-Berechtigungen.");
      return;
    }
    noticeSubject.value = "";
    noticeMessage.value = "";
    toast("Benachrichtigung wurde an alle Nutzer gesendet.");
  });
  noticeSection.append(noticeTitle, noticeHint, noticeSubject, noticeMessage, publishNotice);
  panel.appendChild(noticeSection);

  (profiles || []).filter(profile => profile.user_id !== noirUser.id).forEach(profile => {
    const row = document.createElement("div");
    row.className = "admin-user-row";
    const name = document.createElement("strong");
    name.textContent = profile.display_name || "NOIR Nutzer";
    const message = document.createElement("textarea");
    message.placeholder = "Private Nachricht schreiben …";
    const send = document.createElement("button");
    send.type = "button";
    send.textContent = "Nachricht senden";
    send.addEventListener("click", async () => {
      const body = message.value.trim();
      if (!body) return toast("Bitte gib eine Nachricht ein.");
      const { error: sendError } = await supabaseClient.from("noir_admin_messages").insert({
        sender_user_id: noirUser.id,
        recipient_user_id: profile.user_id,
        body
      });
      if (sendError) {
        console.error("Admin-Nachricht:", sendError);
        toast("Nachricht konnte nicht gesendet werden. Prüfe die Supabase-Migration.");
        return;
      }
      message.value = "";
      toast("Nachricht wurde gesendet.");
    });
    row.append(name, message, send);
    panel.appendChild(row);
  });
}


const SUPPORTED_LANGUAGES = ["de","en","es","fr","it","tr","pl","pt","ru"];
const LANGUAGE_NAMES = {de:"Deutsch",en:"English",es:"Español",fr:"Français",it:"Italiano",tr:"Türkçe",pl:"Polski",pt:"Português",ru:"Русский"};
const UI_TRANSLATIONS = {
en:{"Home":"Home","Entdecken":"Discover","Erstellen":"Create","Chats":"Chats","Profil":"Profile","Einstellungen":"Settings","Sprache":"Language","Automatisch erkennen":"Detect automatically","Name der Geschichte":"Story name","Hintergrund":"Background","Charaktere":"Characters","Einführung":"Introduction","Eröffnung":"Opening scene","Importieren":"Import","Hinzufügen":"Add","Geschichte erstellen":"Create story","Charakter erstellen":"Create character","Was möchtest du zum Leben erwecken?":"What would you like to bring to life?","Wasserzeichen":"Watermark","Dynamisches Cover":"Dynamic cover","Bild einfügen":"Add image","Geschlecht":"Gender","Referenzbild des Charakters (optional)":"Character reference image (optional)","HTML-Styling":"HTML styling","Beschreibung":"Description","Charakter-Intro-Video (optional)":"Character intro video (optional)","Auf der Startseite empfohlen werden":"Recommend on the home page","Meine Kreationen":"My creations","Meine Geschichten":"My stories","Meine Personas":"My personas","Bitte auswählen …":"Please select …","Aus / Ein":"Off / On","Kreativität:":"Creativity:","Antwortlänge":"Response length","Schreibstil":"Writing style"},
es:{"Home":"Inicio","Entdecken":"Descubrir","Erstellen":"Crear","Chats":"Chats","Profil":"Perfil","Einstellungen":"Ajustes","Sprache":"Idioma","Automatisch erkennen":"Detectar automáticamente","Hintergrund":"Trasfondo","Charaktere":"Personajes","Einführung":"Introducción","Eröffnung":"Escena inicial","Importieren":"Importar","Hinzufügen":"Añadir","Geschichte erstellen":"Crear historia","Charakter erstellen":"Crear personaje","Wasserzeichen":"Marca de agua","Dynamisches Cover":"Portada dinámica","Bild einfügen":"Añadir imagen","Geschlecht":"Género","Beschreibung":"Descripción"},
fr:{"Home":"Accueil","Entdecken":"Découvrir","Erstellen":"Créer","Chats":"Discussions","Profil":"Profil","Einstellungen":"Paramètres","Sprache":"Langue","Automatisch erkennen":"Détection automatique","Hintergrund":"Contexte","Charaktere":"Personnages","Einführung":"Introduction","Eröffnung":"Scène d'ouverture","Importieren":"Importer","Hinzufügen":"Ajouter","Geschichte erstellen":"Créer une histoire","Charakter erstellen":"Créer un personnage","Wasserzeichen":"Filigrane","Dynamisches Cover":"Couverture dynamique","Bild einfügen":"Ajouter une image","Geschlecht":"Genre","Beschreibung":"Description"},
it:{"Home":"Home","Entdecken":"Scopri","Erstellen":"Crea","Chats":"Chat","Profil":"Profilo","Einstellungen":"Impostazioni","Sprache":"Lingua","Automatisch erkennen":"Rileva automaticamente","Hintergrund":"Contesto","Charaktere":"Personaggi","Einführung":"Introduzione","Eröffnung":"Scena iniziale","Importieren":"Importa","Hinzufügen":"Aggiungi","Geschichte erstellen":"Crea storia","Charakter erstellen":"Crea personaggio","Wasserzeichen":"Filigrana","Dynamisches Cover":"Copertina dinamica","Bild einfügen":"Aggiungi immagine","Geschlecht":"Genere","Beschreibung":"Descrizione"},
tr:{"Home":"Ana Sayfa","Entdecken":"Keşfet","Erstellen":"Oluştur","Chats":"Sohbetler","Profil":"Profil","Einstellungen":"Ayarlar","Sprache":"Dil","Automatisch erkennen":"Otomatik algıla","Hintergrund":"Arka plan","Charaktere":"Karakterler","Einführung":"Tanıtım","Eröffnung":"Açılış sahnesi","Importieren":"İçe aktar","Hinzufügen":"Ekle","Geschichte erstellen":"Hikâye oluştur","Charakter erstellen":"Karakter oluştur","Wasserzeichen":"Filigran","Dynamisches Cover":"Dinamik kapak","Bild einfügen":"Görsel ekle","Geschlecht":"Cinsiyet","Beschreibung":"Açıklama"},
pl:{"Home":"Start","Entdecken":"Odkrywaj","Erstellen":"Utwórz","Chats":"Czaty","Profil":"Profil","Einstellungen":"Ustawienia","Sprache":"Język","Automatisch erkennen":"Wykryj automatycznie","Hintergrund":"Tło","Charaktere":"Postacie","Einführung":"Wprowadzenie","Eröffnung":"Scena otwierająca","Importieren":"Importuj","Hinzufügen":"Dodaj","Geschichte erstellen":"Utwórz historię","Charakter erstellen":"Utwórz postać","Wasserzeichen":"Znak wodny","Dynamisches Cover":"Dynamiczna okładka","Bild einfügen":"Dodaj obraz","Geschlecht":"Płeć","Beschreibung":"Opis"},
pt:{"Home":"Início","Entdecken":"Descobrir","Erstellen":"Criar","Chats":"Conversas","Profil":"Perfil","Einstellungen":"Definições","Sprache":"Idioma","Automatisch erkennen":"Detetar automaticamente","Hintergrund":"Contexto","Charaktere":"Personagens","Einführung":"Introdução","Eröffnung":"Cena inicial","Importieren":"Importar","Hinzufügen":"Adicionar","Geschichte erstellen":"Criar história","Charakter erstellen":"Criar personagem","Wasserzeichen":"Marca de água","Dynamisches Cover":"Capa dinâmica","Bild einfügen":"Adicionar imagem","Geschlecht":"Género","Beschreibung":"Descrição"},
ru:{"Home":"Главная","Entdecken":"Обзор","Erstellen":"Создать","Chats":"Чаты","Profil":"Профиль","Einstellungen":"Настройки","Sprache":"Язык","Automatisch erkennen":"Определять автоматически","Hintergrund":"Предыстория","Charaktere":"Персонажи","Einführung":"Введение","Eröffnung":"Начальная сцена","Importieren":"Импортировать","Hinzufügen":"Добавить","Geschichte erstellen":"Создать историю","Charakter erstellen":"Создать персонажа","Wasserzeichen":"Водяной знак","Dynamisches Cover":"Динамическая обложка","Bild einfügen":"Добавить изображение","Geschlecht":"Пол","Beschreibung":"Описание"}
};

Object.assign(UI_TRANSLATIONS.en,{
 "Für dich":"For you","Wöchentliche Auswahl":"Weekly picks","Beliebte Chats":"Popular chats","Aufsteigender Stern":"Rising star","Absolute Favoriten":"All-time favorites","Neuerscheinungen":"New releases","Magisch":"Magical","Szenario":"Scenario","Schutzmafia":"Protective mafia",
 "Deine NOIR-Welt wartet.":"Your NOIR world is waiting.","Lade das erste Video deines Charakters hoch.":"Upload your character's first video.","Video hochladen":"Upload video","Charaktere, Geschichten und Themen suchen …":"Search characters, stories and topics …",
 "Filter":"Filters","ERSCHAFFE DEINE WELT":"CREATE YOUR WORLD","Was möchtest du zum Leben erwecken?":"What would you like to bring to life?","Geschichte":"Story","Charakter":"Character","Klicke hier oder ziehe ein Bild hinein (max. 2 MB)":"Click here or drag an image here (max. 2 MB)","Aus / Ein":"Off / On","Name der Geschichte":"Story name","Hintergrund":"Background","Füge mindestens 2 Charaktere hinzu und lege Aussehen und Persönlichkeit jedes Charakters fest.":"Add at least 2 characters and define each character's appearance and personality.","Einführung":"Introduction","Eröffnung":"Opening scene","Geschichte erstellen":"Create story","Name":"Name","Bitte auswählen …":"Please select …","Weiblich":"Female","Männlich":"Male","Divers":"Non-binary","Keine Angabe":"Prefer not to say","Referenzbild des Charakters (optional)":"Character reference image (optional)","Für spätere Bild- oder Videogenerierung.":"For future image or video generation.","Referenzbild hochladen":"Upload reference image","HTML-Styling":"HTML styling","Beschreibung":"Description","Charakter-Intro-Video (optional)":"Character intro video (optional)","Intro-Video hochladen":"Upload intro video","Auf der Startseite empfohlen werden":"Recommend on the home page","Meine Kreationen":"My creations","Meine Geschichten":"My stories","Meine Personas":"My personas","Persona erstellen":"Create persona",
 "Deine Unterhaltungen erscheinen hier.":"Your conversations will appear here.","Benachrichtigungen":"Notifications","NOIR MEMBER":"NOIR MEMBER","Mein Profil":"My profile","Profil bearbeiten":"Edit profile","Follower":"Followers","Folgt":"Following","Gefällt":"Likes","Interaktionen":"Interactions","Noch keine Biografie. Füge eine Beschreibung hinzu.":"No bio yet. Add a description.","Meine Charaktere":"My characters","Belohnungen":"Rewards","Verlauf":"History",
 "Video teilen":"Share video","Zeige der NOIR-Community deinen Charakter.":"Show your character to the NOIR community.","Video veröffentlichen":"Publish video","Kommentare":"Comments","Senden":"Send","Willkommen bei NOIR":"Welcome to NOIR","Melde dich an oder erstelle ein Konto.":"Sign in or create an account.","Anmelden":"Sign in","Registrieren":"Sign up","Mit Google anmelden":"Continue with Google","Abmelden":"Sign out","Charakterbild":"Character image","Kategorie":"Category","Eigene":"Custom","Gaming":"Gaming","Romance":"Romance","Fantasy":"Fantasy","Drama":"Drama","Anime":"Anime","Horror":"Horror","Alltag":"Everyday life","Alter":"Age","Persönlichkeit":"Personality","Hintergrundgeschichte":"Backstory","Erste Nachricht":"First message","Öffentlich sichtbar machen":"Make publicly visible","Speichern":"Save","Löschen":"Delete","Alle":"All","Profil":"Profile","Anzeigename":"Display name","Biografie":"Bio","Zuletzt verwendet":"Recently used","Hintergrund und Welt":"Background and world","Geschichte speichern":"Save story","Einstellungen":"Settings","Chat-Einstellungen":"Chat settings","Charakter-Gedächtnis":"Character memory","Persona bearbeiten":"Edit persona","Das mag ich":"Things I like","Das mag ich nicht":"Things I dislike","Aussehen":"Appearance","Was bin ich für den Charakter?":"What am I to the character?","Persona speichern":"Save persona","Persona löschen":"Delete persona","Meine Persona":"My persona","Verwalte deine Identität für diesen Chat.":"Manage your identity for this chat.","Persona auswählen":"Choose persona","Persona bearbeiten":"Edit persona","Persona erstellen":"Create persona","Welche Persona möchtest du in diesem Chat verwenden?":"Which persona would you like to use in this chat?","Deine Personas":"Your personas","Keine Persona ausgewählt":"No persona selected","Auswahl übernehmen":"Confirm selection","Ausgewählte Persona bearbeiten":"Edit selected persona","Neuen Chat starten":"Start a new chat","Wähle den Charakter für deine Unterhaltung.":"Choose a character for your conversation.","Chat öffnen":"Open chat","Deine Charakter-Belohnungen":"Your character rewards","Alle fünf Level wird eine zufällige Überraschung freigeschaltet.":"A random surprise unlocks every five levels.",
 "Meine Interessen":"My interests","Bearbeiten":"Edit","Tippe auf einen Tag, um ihn zu öffnen":"Tap a tag to open it","Inhaltstyp":"Content type","Stimme":"Voice","Mit Stimme":"With voice","Ohne Stimme":"Without voice","Event":"Event","Zurzeit sind keine Events hinterlegt.":"There are currently no events.","Identität":"Identity","Verwildert":"Feral","Problemjugendlicher":"Troubled teen","Pelzig":"Furry","Muskel":"Muscular","Zwillinge":"Twins","Monster":"Monster","Persönlichkeit":"Personality","Yandere":"Yandere","Kuudere":"Kuudere","Schützend":"Protective","Tsundere":"Tsundere","Beziehung":"Relationship","Verheirateter Partner":"Married partner","Feinde zu Liebenden":"Enemies to lovers","Untreue":"Infidelity","Bester Freund":"Best friend","Stimmung":"Mood","Vanille":"Vanilla","Perspektive":"Point of view","Weibliche Perspektive":"Female POV","Jede Perspektive":"Any POV","Männliche Perspektive":"Male POV","Thema":"Theme","Nichtmenschlich":"Non-human","Bösewicht":"Villain","Vampir":"Vampire","Dämon":"Demon","Held":"Hero","Romantisch":"Romantic","Aktion":"Action","Herzwärmend":"Heartwarming","Realistisch":"Realistic","Fiktiv":"Fictional","Mehrere Verbrechen":"Multiple crimes","Überlieferung":"Lore","Geheimnis":"Mystery","Zurücksetzen":"Reset","Anwenden":"Apply",
 "Du bist noch nicht angemeldet.":"You are not signed in yet.","Profil konnte nicht geladen werden.":"Could not load profile.","NOIR Nutzer":"NOIR user","Noch keine Biografie vorhanden.":"No bio yet.","Nachrichten vom NOIR-Team":"Messages from the NOIR team","Nachrichten werden geladen …":"Loading messages …","Postfach ist noch nicht eingerichtet.":"Inbox is not set up yet.","Du hast noch keine Nachrichten.":"You have no messages yet.","Eigene Charaktere":"Your characters","Lösen":"Unpin","Anpinnen":"Pin","Diesen Chat wirklich löschen?":"Are you sure you want to delete this chat?","Chat konnte nicht gelöscht werden.":"Could not delete chat.","Du hast noch keine Geschichten gespeichert.":"You haven't saved any stories yet.","Unbenannte Geschichte":"Untitled story","Keine Beschreibung.":"No description.","Mit dieser Geschichte spielen":"Play this story","Geschichte löschen":"Delete story","Möchtest du diese Geschichte wirklich löschen?":"Are you sure you want to delete this story?","Geschichte gelöscht.":"Story deleted.","Admin-Verwaltung":"Admin management","Du kannst alle Charaktere verwalten und Nutzern private Mitteilungen senden.":"You can manage all characters and send private messages to users.","Alle Charaktere":"All characters","dein Charakter":"your character","Nutzercharakter":"user character","Nutzern schreiben":"Message users","Nutzerliste nicht verfügbar. Bitte prüfe die Admin-RLS-Migration in Supabase.":"User list unavailable. Please check the admin RLS migration in Supabase.","Private Nachricht schreiben …":"Write a private message …","Admin-Nachricht:":"Admin message:","Nachricht konnte nicht gesendet werden. Prüfe die Supabase-Migration.":"Could not send message. Check the Supabase migration.","Nachricht wurde gesendet.":"Message sent.","Chat-Erlebnis":"Chat experience","Chat-Archiv":"Chat archive","Medien & Assets":"Media & assets","Darstellung":"Appearance","Sonstiges":"Other","Gesprächsstil":"Conversation style","Natürlich":"Natural","Emotional":"Emotional","Beschreibend":"Descriptive","Direkt":"Direct","Literarisch":"Literary","Rollenspiel":"Roleplay","Temperatur / Kreativität:":"Temperature / creativity:","Maximale Antwortlänge (Wörter)":"Maximum response length (words)","Beziehungsentwicklung aktivieren":"Enable relationship development","Charakter darf sich von selbst melden":"Allow character to message you first","Ursprünglichen Charakter wiederherstellen":"Restore original character","Chatverlauf durchsuchen":"Search chat history","Wort oder Satz eingeben":"Enter a word or phrase","Im Chat suchen":"Search in chat","Keine Persona":"No persona","Bitte öffne zuerst einen Chat.":"Please open a chat first.","Bitte wähle zuerst eine Persona aus.":"Please select a persona first.","Bitte gib deiner Persona einen Namen.":"Please enter a name for your persona.","Persona aktualisiert.":"Persona updated.","Persona erstellt.":"Persona created.","Persona gelöscht.":"Persona deleted.","Bitte gib deiner Geschichte einen Namen.":"Please enter a name for your story.","Bitte melde dich zuerst an.":"Please sign in first.","Bitte gib einen Namen ein.":"Please enter a name.","Du kannst nur deine eigenen Charaktere bearbeiten.":"You can only edit your own characters.","Bitte wähle eine Bilddatei aus.":"Please choose an image file.","Das Bild darf höchstens 2 MB groß sein.":"The image must be no larger than 2 MB.","Charakter-Gedächtnis gespeichert.":"Character memory saved.","Charakter-Gedächtnis gelöscht.":"Character memory deleted.",
 "Sprache / Language":"Language","Die App übernimmt nach Möglichkeit die Sprache deines Geräts. Du kannst sie jederzeit ändern.":"The app will use your device language when possible. You can change it at any time.","Kreativität:":"Creativity:","Antwortlänge":"Response length","Schreibstil":"Writing style","Kurz":"Short","Normal":"Normal","Lang":"Long","Charakter bearbeiten":"Edit character","Charakter erstellen":"Create character","Vorschau":"Preview","Bildvorschau":"Image preview","Chat-Einstellungsbereiche":"Chat settings sections","Chat-Einstellungen":"Chat settings"
});


/* Ergänzende vollständige UI-Texte für dynamische Bereiche und Dialoge. */
Object.assign(UI_TRANSLATIONS.en,{
 "NOIR AI":"NOIR AI","Für dich":"For you","Deine NOIR-Welt wartet.":"Your NOIR world is waiting.","Lade das erste Video deines Charakters hoch.":"Upload your character's first video.","＋ Video hochladen":"＋ Upload video","Filter":"Filters","Wöchentliche Auswahl":"Weekly picks","Beliebte Chats":"Popular chats","Aufsteigender Stern":"Rising star","Absolute Favoriten":"All-time favorites","Neuerscheinungen":"New releases","Magisch":"Magical","Szenario":"Scenario","Schutzmafia":"Protective mafia","ERSCHAFFE DEINE WELT":"CREATE YOUR WORLD","▣ Geschichte":"▣ Story","♙ Charakter":"♙ Character","Klicke hier oder ziehe ein Bild hinein (max. 2 MB)":"Click here or drag an image here (max. 2 MB)","Füge mindestens 2 Charaktere hinzu und lege Aussehen und Persönlichkeit jedes Charakters fest.":"Add at least 2 characters and define each character's appearance and personality.","⇧ Importieren":"⇧ Import","＋ Hinzufügen":"＋ Add","✓ Geschichte erstellen":"✓ Create story","Weiblich":"Female","Männlich":"Male","Divers":"Non-binary","Keine Angabe":"Prefer not to say","Für spätere Bild- oder Videogenerierung.":"For future image or video generation.","⇧ Referenzbild hochladen":"⇧ Upload reference image","▶ Intro-Video hochladen":"▶ Upload intro video","ⓘ Auf der Startseite empfohlen werden":"ⓘ Recommend on the home page","＋ Persona erstellen":"＋ Create persona","Chat":"Chat","Benachrichtigungen":"Notifications","Benachrichtigungen werden geladen …":"Loading notifications …","NOIR MEMBER":"NOIR MEMBER","Follower":"Followers","Folgt":"Following","Interaktionen":"Interactions","Noch keine Biografie. Füge eine Beschreibung hinzu.":"No bio yet. Add a description.","＋ Erstellen":"＋ Create","LV 0 · Allein":"LV 0 · Alone","0 Nachrichten · noch 20 bis LV 1":"0 messages · 20 to LV 1","0/20 Nachrichten bis zum nächsten Level":"0/20 messages until the next level","🎁 Belohnungen (0)":"🎁 Rewards (0)","Verlauf":"History","Video (MP4, WebM oder MOV · max. 50 MB)":"Video (MP4, WebM or MOV · max. 50 MB)","Beschreibung (optional)":"Description (optional)","Kommentare":"Comments","Willkommen bei NOIR":"Welcome to NOIR","Melde dich an oder erstelle ein Konto.":"Sign in or create an account.","Anmelden":"Sign in","Registrieren":"Sign up","Mit Google anmelden":"Continue with Google","Abmelden":"Sign out","Charakterbild":"Character image","Eigene":"Custom","Drama":"Drama","Alltag":"Everyday life","Alter":"Age","Hintergrundgeschichte":"Backstory","Erste Nachricht":"First message","Öffentlich sichtbar machen":"Make publicly visible","Anzeigename":"Display name","Biografie":"Bio","Zuletzt verwendet":"Recently used","Hintergrund und Welt":"Background and world","Geschichte speichern":"Save story","Charakter-Gedächtnis":"Character memory","Bitte auswählen":"Please select","Das mag ich":"Things I like","Das mag ich nicht":"Things I dislike","Aussehen":"Appearance","Was bin ich für den Charakter?":"What am I to the character?","Meine Persona":"My persona","Verwalte deine Identität für diesen Chat.":"Manage your identity for this chat.","♙ Persona auswählen":"♙ Choose persona","✎ Persona bearbeiten":"✎ Edit persona","Welche Persona möchtest du in diesem Chat verwenden?":"Which persona would you like to use in this chat?","Neuen Chat starten":"Start a new chat","Wähle den Charakter für deine Unterhaltung.":"Choose a character for your conversation.","Deine Charakter-Belohnungen":"Your character rewards","Alle fünf Level wird eine zufällige Überraschung freigeschaltet.":"A random surprise unlocks every five levels.","Femboy":"Femboy","Mafia":"Mafia","LGBTQ+":"LGBTQ+","MLM":"MLM","WLW":"WLW","RPG":"RPG","OC":"OC","Historisch":"Historical","Spiel":"Game","Omegaverse":"Omegaverse","Alle":"All","Bitte gib deiner Persona einen Namen.":"Please enter a name for your persona.","Möchtest du diese Persona wirklich löschen?":"Are you sure you want to delete this persona?","Persona gelöscht.":"Persona deleted.","Keine Angabe":"Not specified","Keine Beziehung angegeben":"No relationship specified","Keine Beschreibung":"No description","Bitte öffne zuerst einen Chat.":"Please open a chat first.","Bitte wähle zuerst eine Persona aus.":"Please select a persona first.","Du hast noch keine Geschichten gespeichert.":"You haven't saved any stories yet.","Unbenannte Geschichte":"Untitled story","Mit dieser Geschichte spielen":"Play this story","Geschichte löschen":"Delete story","Möchtest du diese Geschichte wirklich löschen?":"Are you sure you want to delete this story?","Geschichte wurde auf diesem Gerät gespeichert.":"Story saved on this device.","Bitte gib deiner Geschichte einen Namen.":"Please enter a name for your story.","Bitte wähle eine Bilddatei aus.":"Please choose an image file.","Das Bild darf höchstens 2 MB groß sein.":"The image must be no larger than 2 MB.","Bild-Upload fehlgeschlagen. Prüfe die Storage-Berechtigungen.":"Image upload failed. Check storage permissions.","Gefällt mir":"Like","Keine Charaktere gefunden.":"No characters found.","Geschichte starten":"Start story","Keine passenden Inhalte gefunden. Passe deine Filter an.":"No matching content found. Adjust your filters.","Wähle deine Interessen aus.":"Choose your interests.","Filter zurückgesetzt.":"Filters reset.","Du kannst nur deine eigenen Charaktere bearbeiten.":"You can only edit your own characters.","Charakter bearbeiten":"Edit character","Charakter erfolgreich gespeichert.":"Character saved successfully.","Charakter konnte nicht gespeichert werden.":"Could not save character.","Du kannst nur eigene Charaktere löschen.":"You can only delete your own characters.","Charakter gelöscht.":"Character deleted.","Charakter konnte nicht gelöscht werden.":"Could not delete character.","Bitte ein Bild bis maximal 2 MB auswählen.":"Please choose an image up to 2 MB.","Bitte ein Video bis maximal 50 MB auswählen.":"Please choose a video up to 50 MB.","Die JSON-Datei konnte nicht importiert werden.":"Could not import the JSON file.","Bitte füge mindestens 2 Charaktere mit Beschreibung hinzu.":"Please add at least 2 characters with descriptions.","Bitte E-Mail und Passwort eingeben.":"Please enter your email and password.","Bitte bestätige zuerst deine E-Mail-Adresse.":"Please confirm your email address first.","Konto erfolgreich erstellt.":"Account created successfully.","Profil konnte nicht geladen werden.":"Could not load profile.","Noch keine Biografie vorhanden.":"No bio yet.","Postfach ist noch nicht eingerichtet.":"Inbox is not set up yet.","Du hast noch keine Nachrichten.":"You have no messages yet.","Profil konnte nicht gespeichert werden.":"Could not save profile.","Profil erfolgreich gespeichert!":"Profile saved successfully!","Du kannst alle Charaktere verwalten und Nutzern private Mitteilungen senden.":"You can manage all characters and send private messages to users.","Nutzerliste nicht verfügbar. Bitte prüfe die Admin-RLS-Migration in Supabase.":"User list unavailable. Please check the admin RLS migration in Supabase.","Private Nachricht schreiben …":"Write a private message …","Nachricht senden":"Send message","Bitte gib eine Nachricht ein.":"Please enter a message.","Nachricht konnte nicht gesendet werden. Prüfe die Supabase-Migration.":"Could not send message. Check the Supabase migration.","Nachricht wurde gesendet.":"Message sent.","Bitte gib einen Suchbegriff ein.":"Please enter a search term.","Keine Treffer gefunden.":"No results found.","Noch keine Nachricht zum Anpinnen vorhanden.":"There are no messages to pin yet.","Nachricht angepinnt.":"Message pinned.","Meldung wurde auf diesem Gerät gespeichert.":"Report saved on this device.","Meine Momente – Videos automatisch erstellen":"My moments – create videos automatically","Bilder automatisch erstellen":"Create images automatically","Erzählerstimme aktivieren":"Enable narrator voice","Sprach-Autoplay aktivieren":"Enable voice autoplay","Video-Ton aktivieren":"Enable video sound","Streaming-Antworten aktivieren":"Enable streaming responses","Verstoß":"Violation","Belästigung":"Harassment","Gesperrt, bis ein ausdrücklich kostenloses Medienmodell verfügbar ist.":"Unavailable until a confirmed free media model is available.","Ursprünglicher Charakter wiederhergestellt.":"Original character restored.","Es sind keine Charaktere verfügbar.":"No characters are available.","Bitte wähle einen Charakter aus.":"Please select a character.","Neuer Chat konnte nicht gestartet werden.":"Could not start a new chat.","Bitte melde dich an, um ein Video hochzuladen.":"Please sign in to upload a video.","Erstelle zuerst einen Charakter.":"Create a character first.","Noch keine Videos":"No videos yet","Sei die erste Person, die eine Geschichte teilt.":"Be the first to share a story.","Bitte wähle ein Video und einen Charakter.":"Please select a video and a character.","Bitte MP4, WebM oder MOV bis maximal 50 MB verwenden.":"Please use MP4, WebM or MOV up to 50 MB.","Dein Video wurde veröffentlicht.":"Your video has been published.","Bitte später erneut versuchen.":"Please try again later.","Der Charakter ist nicht verfügbar.":"The character is unavailable.","Like konnte nicht gespeichert werden.":"Could not save like.","Kommentar konnte nicht gespeichert werden.":"Could not save comment.","Charakter nicht gefunden.":"Character not found.","Chat konnte nicht erstellt werden.":"Could not create chat.","Melde dich an, um deine Benachrichtigungen zu sehen.":"Sign in to see your notifications.","Du hast derzeit keine neuen Benachrichtigungen.":"You have no new notifications.","Nachricht vom NOIR-Team":"Message from the NOIR team","Unterhaltung öffnen":"Open conversation","Bitte melde dich an, damit NOIR die KI sicher verbinden kann.":"Please sign in so NOIR can securely connect the AI.","Wird persönlich erstellt …":"Creating your personal reward …","Deine persönliche Belohnung ist gespeichert.":"Your personal reward has been saved.","Belohnung konnte nicht erstellt werden.":"Could not create reward.","Noch keine Belohnungen. Bei jedem fünften Level wartet eine Überraschung.":"No rewards yet. A surprise awaits every fifth level.","Persönliche Belohnung erstellen":"Create personal reward","Belohnung freigeschaltet. Öffne das Archiv, um den Text erneut zu erstellen.":"Reward unlocked. Open the archive to generate the text again.","Bitte gib einen Namen ein.":"Please enter a name.","Natürlich":"Natural","Kurz":"Short","Normal":"Normal","Lang":"Long","Schreibe eine Nachricht ...":"Write a message ...","Deine Meinung …":"Your comment …","Was passiert in deinem Video?":"What's happening in your video?","Wie ist dein Charakter?":"What is your character like?","Was ist seine Geschichte?":"What is their story?","Wie begrüßt dich dein Charakter?":"How does your character greet you?","Erzähle etwas über dich ...":"Tell us something about yourself ...","Gib deiner Geschichte einen Namen …":"Give your story a name …","Gib den Namen des Charakters ein …":"Enter the character's name …","Beschreibe Aussehen, Persönlichkeit, Vergangenheit und wichtige Beziehungen deines Charakters …":"Describe your character's appearance, personality, past and important relationships …","Stelle deinen Charakter vor. Dieser Text wird oben im Chat angezeigt und nicht an die KI gesendet.":"Introduce your character. This text is displayed above the chat and is not sent to the AI.","Beschreibe deinen Charakter ausführlich. Dieses Feld ist erforderlich.":"Describe your character in detail. This field is required.","Schreibe die Eröffnungsszene mit deinem Charakter …":"Write the opening scene with your character …","Charaktere, Geschichten und Themen suchen …":"Search characters, stories and topics …","Was möchtest du zum Leben erwecken?":"What would you like to bring to life?","Lege Schauplatz, Charaktere und wichtige Beziehung deiner Geschichte fest. Füge Handlungsideen, eigene Prompts oder Regeln hinzu. Diese Details bestimmen, wie sich die Geschichte entwickelt.":"Set the setting, characters and key relationships of your story. Add plot ideas, custom prompts or rules. These details shape how the story develops.","Stelle deinen Charakter, deine Geschichte oder beides vor. Dieser Text wird oben im Chat angezeigt und nicht an die KI gesendet.":"Introduce your character, your story, or both. This text is displayed above the chat and is not sent to the AI.","Schreibe die Eröffnungsszene. Nutze Anführungszeichen für Dialoge und Sternchen für Handlungen/Erzählungen, z. B. *Sie sieht auf.* „Du bist zu früh.“":"Write the opening scene. Use quotation marks for dialogue and asterisks for actions/narration, e.g. *She looks up.* “You're early.”","Beschreibe deinen Charakter ausführlich. Dieses Feld ist erforderlich.":"Describe your character in detail. This field is required.","Für dich":"For you","Tippe auf einen Tag, um ihn zu öffnen":"Tap a tag to open it","Zurzeit sind keine Events hinterlegt.":"There are currently no events.","Zurücksetzen":"Reset","Anwenden":"Apply","Zurück":"Back","Beziehungsfortschritt":"Relationship progress","Persona verwalten":"Manage persona","E-Mail":"Email","Passwort":"Password","Emoji auswählen":"Choose emoji","Schließen":"Close"
});
Object.assign(UI_TRANSLATIONS.es,{
 "Für dich":"Para ti","Filter":"Filtros","Benachrichtigungen":"Notificaciones","Anmelden":"Iniciar sesión","Registrieren":"Registrarse","Abmelden":"Cerrar sesión","Speichern":"Guardar","Löschen":"Eliminar","Senden":"Enviar","Zurück":"Atrás","Anwenden":"Aplicar","Zurücksetzen":"Restablecer","Meine Charaktere":"Mis personajes","Meine Geschichten":"Mis historias","Meine Personas":"Mis personas","Wasserzeichen":"Marca de agua","Dynamisches Cover":"Portada dinámica","Geschichte erstellen":"Crear historia","Charakter erstellen":"Crear personaje","Video teilen":"Compartir vídeo","Kommentare":"Comentarios"
});
/* Fehlende spanische Übersetzungen für den Erstellen-Bereich und leere Listen. */
Object.assign(UI_TRANSLATIONS.es,{
 "ERSCHAFFE DEINE WELT":"CREA TU MUNDO",
 "Was möchtest du zum Leben erwecken?":"¿Qué quieres dar vida?",
 "Klicke hier oder ziehe ein Bild hinein (max. 2 MB)":"Haz clic aquí o arrastra una imagen (máx. 2 MB)",
 "Aus / Ein":"Desactivado / Activado",
 "Name der Geschichte":"Nombre de la historia",
 "Füge mindestens 2 Charaktere hinzu und lege Aussehen und Persönlichkeit jedes Charakters fest.":"Añade al menos 2 personajes y define el aspecto y la personalidad de cada uno.",
 "Einführung":"Introducción",
 "Eröffnung":"Escena inicial",
 "Importieren":"Importar",
 "＋ Hinzufügen":"＋ Añadir",
 "⇧ Importieren":"⇧ Importar",
 "✓ Geschichte erstellen":"✓ Crear historia",
 "Du hast noch keine Geschichten gespeichert.":"Todavía no has guardado ninguna historia.",
 "Keine Charaktere gefunden.":"No se encontraron personajes.",
 "Meine Kreationen":"Mis creaciones",
 "Meine Geschichten":"Mis historias",
 "Meine Personas":"Mis personas",
 "＋ Persona erstellen":"＋ Crear persona",
 "Charakter":"Personaje",
 "Geschichte":"Historia",
 "Weiblich":"Femenino",
 "Männlich":"Masculino",
 "Divers":"No binario",
 "Keine Angabe":"Prefiero no decirlo",
 "Alter":"Edad",
 "Jahre":"años",
 "Ghosts Partnerin":"La pareja de Ghost",
 "Selbstbewusst, humorvoll und loyal":"Segura de sí misma, divertida y leal",
 "Bearbeiten":"Editar",
 "＋ Erstellen":"＋ Crear"
});

Object.assign(UI_TRANSLATIONS.fr,{
 "Für dich":"Pour vous","Filter":"Filtres","Benachrichtigungen":"Notifications","Anmelden":"Se connecter","Registrieren":"S'inscrire","Abmelden":"Se déconnecter","Speichern":"Enregistrer","Löschen":"Supprimer","Senden":"Envoyer","Zurück":"Retour","Anwenden":"Appliquer","Zurücksetzen":"Réinitialiser","Meine Charaktere":"Mes personnages","Meine Geschichten":"Mes histoires","Meine Personas":"Mes personas","Wasserzeichen":"Filigrane","Dynamisches Cover":"Couverture dynamique","Geschichte erstellen":"Créer une histoire","Charakter erstellen":"Créer un personnage","Video teilen":"Partager la vidéo","Kommentare":"Commentaires"
});
Object.assign(UI_TRANSLATIONS.it,{
 "Für dich":"Per te","Filter":"Filtri","Benachrichtigungen":"Notifiche","Anmelden":"Accedi","Registrieren":"Registrati","Abmelden":"Esci","Speichern":"Salva","Löschen":"Elimina","Senden":"Invia","Zurück":"Indietro","Anwenden":"Applica","Zurücksetzen":"Reimposta","Meine Charaktere":"I miei personaggi","Meine Geschichten":"Le mie storie","Meine Personas":"Le mie persona","Wasserzeichen":"Filigrana","Dynamisches Cover":"Copertina dinamica","Geschichte erstellen":"Crea storia","Charakter erstellen":"Crea personaggio","Video teilen":"Condividi video","Kommentare":"Commenti"
});
Object.assign(UI_TRANSLATIONS.tr,{
 "Für dich":"Senin için","Filter":"Filtreler","Benachrichtigungen":"Bildirimler","Anmelden":"Giriş yap","Registrieren":"Kaydol","Abmelden":"Çıkış yap","Speichern":"Kaydet","Löschen":"Sil","Senden":"Gönder","Zurück":"Geri","Anwenden":"Uygula","Zurücksetzen":"Sıfırla","Meine Charaktere":"Karakterlerim","Meine Geschichten":"Hikâyelerim","Meine Personas":"Personalarım","Wasserzeichen":"Filigran","Dynamisches Cover":"Dinamik kapak","Geschichte erstellen":"Hikâye oluştur","Charakter erstellen":"Karakter oluştur","Video teilen":"Video paylaş","Kommentare":"Yorumlar"
});
Object.assign(UI_TRANSLATIONS.pl,{
 "Für dich":"Dla Ciebie","Filter":"Filtry","Benachrichtigungen":"Powiadomienia","Anmelden":"Zaloguj się","Registrieren":"Zarejestruj się","Abmelden":"Wyloguj się","Speichern":"Zapisz","Löschen":"Usuń","Senden":"Wyślij","Zurück":"Wstecz","Anwenden":"Zastosuj","Zurücksetzen":"Wyczyść","Meine Charaktere":"Moje postacie","Meine Geschichten":"Moje historie","Meine Personas":"Moje persony","Wasserzeichen":"Znak wodny","Dynamisches Cover":"Dynamiczna okładka","Geschichte erstellen":"Utwórz historię","Charakter erstellen":"Utwórz postać","Video teilen":"Udostępnij film","Kommentare":"Komentarze"
});
Object.assign(UI_TRANSLATIONS.pt,{
 "Für dich":"Para ti","Filter":"Filtros","Benachrichtigungen":"Notificações","Anmelden":"Entrar","Registrieren":"Registar","Abmelden":"Sair","Speichern":"Guardar","Löschen":"Eliminar","Senden":"Enviar","Zurück":"Voltar","Anwenden":"Aplicar","Zurücksetzen":"Repor","Meine Charaktere":"As minhas personagens","Meine Geschichten":"As minhas histórias","Meine Personas":"As minhas personas","Wasserzeichen":"Marca de água","Dynamisches Cover":"Capa dinâmica","Geschichte erstellen":"Criar história","Charakter erstellen":"Criar personagem","Video teilen":"Partilhar vídeo","Kommentare":"Comentários"
});
Object.assign(UI_TRANSLATIONS.ru,{
 "Für dich":"Для вас","Filter":"Фильтры","Benachrichtigungen":"Уведомления","Anmelden":"Войти","Registrieren":"Зарегистрироваться","Abmelden":"Выйти","Speichern":"Сохранить","Löschen":"Удалить","Senden":"Отправить","Zurück":"Назад","Anwenden":"Применить","Zurücksetzen":"Сбросить","Meine Charaktere":"Мои персонажи","Meine Geschichten":"Мои истории","Meine Personas":"Мои персоны","Wasserzeichen":"Водяной знак","Dynamisches Cover":"Динамическая обложка","Geschichte erstellen":"Создать историю","Charakter erstellen":"Создать персонажа","Video teilen":"Поделиться видео","Kommentare":"Комментарии"
});

/* Übersetzungen für den Community-/Video-Bereich in allen App-Sprachen. */
const COMMUNITY_EMPTY_TRANSLATIONS = {
 en: {"Noch keine Videos":"No videos yet","Sei die erste Person, die eine Geschichte teilt.":"Be the first to share a story.","＋ Video hochladen":"＋ Upload video"},
 es: {"Noch keine Videos":"Todavía no hay vídeos","Sei die erste Person, die eine Geschichte teilt.":"Sé la primera persona en compartir una historia.","＋ Video hochladen":"＋ Subir vídeo"},
 fr: {"Noch keine Videos":"Aucune vidéo pour le moment","Sei die erste Person, die eine Geschichte teilt.":"Soyez la première personne à partager une histoire.","＋ Video hochladen":"＋ Importer une vidéo"},
 it: {"Noch keine Videos":"Ancora nessun video","Sei die erste Person, die eine Geschichte teilt.":"Sii la prima persona a condividere una storia.","＋ Video hochladen":"＋ Carica video"},
 tr: {"Noch keine Videos":"Henüz video yok","Sei die erste Person, die eine Geschichte teilt.":"Bir hikâye paylaşan ilk kişi ol.","＋ Video hochladen":"＋ Video yükle"},
 pl: {"Noch keine Videos":"Nie ma jeszcze filmów","Sei die erste Person, die eine Geschichte teilt.":"Bądź pierwszą osobą, która udostępni historię.","＋ Video hochladen":"＋ Prześlij film"},
 pt: {"Noch keine Videos":"Ainda não há vídeos","Sei die erste Person, die eine Geschichte teilt.":"Sê a primeira pessoa a partilhar uma história.","＋ Video hochladen":"＋ Carregar vídeo"},
 ru: {"Noch keine Videos":"Пока нет видео","Sei die erste Person, die eine Geschichte teilt.":"Станьте первым, кто поделится историей.","＋ Video hochladen":"＋ Загрузить видео"}
};
for (const [language, entries] of Object.entries(COMMUNITY_EMPTY_TRANSLATIONS)) {
 UI_TRANSLATIONS[language] = Object.assign({}, UI_TRANSLATIONS[language] || {}, entries);
}

/* Italienische Beschriftungen aus importierten/älteren Erstellungsformularen.
   Diese Einträge werden in die jeweils ausgewählte Zielsprache übersetzt. */
const ITALIAN_FORM_TRANSLATIONS = {
 de: {"Nome":"Name","Genere":"Geschlecht","Contesto":"Kontext","Introduzione":"Einführung","Descrizione":"Beschreibung","Scena iniziale":"Anfangsszene","Personaggi":"Charaktere","Aggiungi immagine":"Bild hinzufügen","Carica immagine di riferimento":"Referenzbild hochladen","Immagine di riferimento del personaggio (facoltativa)":"Referenzbild des Charakters (optional)","Stile HTML":"HTML-Styling","Spento / Acceso":"Aus / Ein","Carica video introduttivo":"Intro-Video hochladen","Video introduttivo del personaggio (facoltativo)":"Charakter-Intro-Video (optional)","Consigliato nella pagina iniziale":"Auf der Startseite empfohlen werden","Crea personaggio":"Charakter erstellen"},
 en: {"Nome":"Name","Genere":"Gender","Contesto":"Context","Introduzione":"Introduction","Descrizione":"Description","Scena iniziale":"Opening scene","Personaggi":"Characters","Aggiungi immagine":"Add image","Carica immagine di riferimento":"Upload reference image","Immagine di riferimento del personaggio (facoltativa)":"Character reference image (optional)","Stile HTML":"HTML styling","Spento / Acceso":"Off / On","Carica video introduttivo":"Upload intro video","Video introduttivo del personaggio (facoltativo)":"Character intro video (optional)","Consigliato nella pagina iniziale":"Recommend on the home page","Crea personaggio":"Create character"},
 es: {"Nome":"Nombre","Genere":"Género","Contesto":"Contexto","Introduzione":"Introducción","Descrizione":"Descripción","Scena iniziale":"Escena inicial","Personaggi":"Personajes","Aggiungi immagine":"Añadir imagen","Carica immagine di riferimento":"Subir imagen de referencia","Immagine di riferimento del personaggio (facoltativa)":"Imagen de referencia del personaje (opcional)","Stile HTML":"Estilo HTML","Spento / Acceso":"Desactivado / Activado","Carica video introduttivo":"Subir vídeo de introducción","Video introduttivo del personaggio (facoltativo)":"Vídeo de introducción del personaje (opcional)","Consigliato nella pagina iniziale":"Recomendar en la página de inicio","Crea personaggio":"Crear personaje"},
 fr: {"Nome":"Nom","Genere":"Genre","Contesto":"Contexte","Introduzione":"Introduction","Descrizione":"Description","Scena iniziale":"Scène d'ouverture","Personaggi":"Personnages","Aggiungi immagine":"Ajouter une image","Carica immagine di riferimento":"Importer l'image de référence","Immagine di riferimento del personaggio (facoltativa)":"Image de référence du personnage (facultative)","Stile HTML":"Style HTML","Spento / Acceso":"Désactivé / Activé","Carica video introduttivo":"Importer la vidéo d'introduction","Video introduttivo del personaggio (facoltativo)":"Vidéo d'introduction du personnage (facultative)","Consigliato nella pagina iniziale":"Recommander sur la page d'accueil","Crea personaggio":"Créer un personnage"},
 it: {"Nome":"Nome","Genere":"Genere","Contesto":"Contesto","Introduzione":"Introduzione","Descrizione":"Descrizione","Scena iniziale":"Scena iniziale","Personaggi":"Personaggi","Aggiungi immagine":"Aggiungi immagine","Carica immagine di riferimento":"Carica immagine di riferimento","Immagine di riferimento del personaggio (facoltativa)":"Immagine di riferimento del personaggio (facoltativa)","Stile HTML":"Stile HTML","Spento / Acceso":"Spento / Acceso","Carica video introduttivo":"Carica video introduttivo","Video introduttivo del personaggio (facoltativo)":"Video introduttivo del personaggio (facoltativo)","Consigliato nella pagina iniziale":"Consigliato nella pagina iniziale","Crea personaggio":"Crea personaggio"},
 tr: {"Nome":"Ad","Genere":"Cinsiyet","Contesto":"Bağlam","Introduzione":"Tanıtım","Descrizione":"Açıklama","Scena iniziale":"Açılış sahnesi","Personaggi":"Karakterler","Aggiungi immagine":"Görsel ekle","Carica immagine di riferimento":"Referans görseli yükle","Immagine di riferimento del personaggio (facoltativa)":"Karakter referans görseli (isteğe bağlı)","Stile HTML":"HTML stili","Spento / Acceso":"Kapalı / Açık","Carica video introduttivo":"Tanıtım videosu yükle","Video introduttivo del personaggio (facoltativo)":"Karakter tanıtım videosu (isteğe bağlı)","Consigliato nella pagina iniziale":"Ana sayfada öner","Crea personaggio":"Karakter oluştur"},
 pl: {"Nome":"Nazwa","Genere":"Płeć","Contesto":"Kontekst","Introduzione":"Wprowadzenie","Descrizione":"Opis","Scena iniziale":"Scena początkowa","Personaggi":"Postacie","Aggiungi immagine":"Dodaj obraz","Carica immagine di riferimento":"Prześlij obraz referencyjny","Immagine di riferimento del personaggio (facoltativa)":"Obraz referencyjny postaci (opcjonalnie)","Stile HTML":"Styl HTML","Spento / Acceso":"Wyłączone / Włączone","Carica video introduttivo":"Prześlij film wprowadzający","Video introduttivo del personaggio (facoltativo)":"Film wprowadzający postaci (opcjonalnie)","Consigliato nella pagina iniziale":"Polecaj na stronie głównej","Crea personaggio":"Utwórz postać"},
 pt: {"Nome":"Nome","Genere":"Género","Contesto":"Contexto","Introduzione":"Introdução","Descrizione":"Descrição","Scena iniziale":"Cena inicial","Personaggi":"Personagens","Aggiungi immagine":"Adicionar imagem","Carica immagine di riferimento":"Carregar imagem de referência","Immagine di riferimento del personaggio (facoltativa)":"Imagem de referência da personagem (opcional)","Stile HTML":"Estilo HTML","Spento / Acceso":"Desativado / Ativado","Carica video introduttivo":"Carregar vídeo de introdução","Video introduttivo del personaggio (facoltativo)":"Vídeo de introdução da personagem (opcional)","Consigliato nella pagina iniziale":"Recomendar na página inicial","Crea personaggio":"Criar personagem"},
 ru: {"Nome":"Имя","Genere":"Пол","Contesto":"Контекст","Introduzione":"Введение","Descrizione":"Описание","Scena iniziale":"Начальная сцена","Personaggi":"Персонажи","Aggiungi immagine":"Добавить изображение","Carica immagine di riferimento":"Загрузить эталонное изображение","Immagine di riferimento del personaggio (facoltativa)":"Референс персонажа (необязательно)","Stile HTML":"HTML-стиль","Spento / Acceso":"Выкл. / Вкл.","Carica video introduttivo":"Загрузить вступительное видео","Video introduttivo del personaggio (facoltativo)":"Вступительное видео персонажа (необязательно)","Consigliato nella pagina iniziale":"Рекомендовать на главной странице","Crea personaggio":"Создать персонажа"}
};
for (const [language, entries] of Object.entries(ITALIAN_FORM_TRANSLATIONS)) {
 UI_TRANSLATIONS[language] = Object.assign({}, UI_TRANSLATIONS[language] || {}, entries);
}

/* Gemeinsame Übersetzungen für Navigation und alle zentralen App-Bereiche. */
const COMMON_UI_TRANSLATIONS = {
 en: {
  "Für dich":"For you","Entdecken":"Discover","Erstellen":"Create","Chats":"Chats","Profil":"Profile","Einstellungen":"Settings","Sprache":"Language","Automatisch erkennen":"Detect automatically",
  "Benachrichtigungen":"Notifications","Nachrichten":"Messages","Alle gelesen":"Mark all as read","Gelesen":"Read","Löschen":"Delete","Zurück":"Back","Schließen":"Close","Abbrechen":"Cancel","Bestätigen":"Confirm","Speichern":"Save","Bearbeiten":"Edit","Erstellen":"Create","Suchen":"Search","Filter":"Filters","Anwenden":"Apply","Zurücksetzen":"Reset",
  "Meine Charaktere":"My characters","Meine Kreationen":"My creations","Meine Geschichten":"My stories","Meine Personas":"My personas","Charakter erstellen":"Create character","Geschichte erstellen":"Create story","Persona erstellen":"Create persona","Charakter bearbeiten":"Edit character","Profil bearbeiten":"Edit profile",
  "Name":"Name","Alter":"Age","Geschlecht":"Gender","Persönlichkeit":"Personality","Hintergrund":"Background","Hintergrundgeschichte":"Backstory","Beschreibung":"Description","Einführung":"Introduction","Eröffnung":"Opening scene","Charaktere":"Characters","Kategorie":"Category","Bild":"Image","Profilbild":"Profile picture","Titelbild":"Cover image","Hochladen":"Upload","Bild hochladen":"Upload image","Video hochladen":"Upload video",
  "Antwortlänge":"Response length","Schreibstil":"Writing style","Kreativität":"Creativity","Kurz":"Short","Normal":"Normal","Lang":"Long","Natürlich":"Natural","Emotional":"Emotional","Beschreibend":"Descriptive","Direkt":"Direct","Literarisch":"Literary",
  "Chat-Einstellungen":"Chat settings","Chat-Erlebnis":"Chat experience","Darstellung":"Appearance","Sonstiges":"Other","Medien & Assets":"Media & assets","Chat-Archiv":"Chat archive","Charakter-Gedächtnis":"Character memory","Beziehungsfortschritt":"Relationship progress",
  "Anmelden":"Sign in","Registrieren":"Sign up","Abmelden":"Sign out","Mit Google anmelden":"Continue with Google","Passwort":"Password","E-Mail":"Email","Anzeigename":"Display name","Biografie":"Bio","Follower":"Followers","Folgt":"Following","Gefällt mir":"Like","Kommentare":"Comments","Senden":"Send","Teilen":"Share",
  "Du hast derzeit keine Benachrichtigungen.":"You have no notifications at the moment.","Benachrichtigungen werden geladen …":"Loading notifications …","Deine Unterhaltungen erscheinen hier.":"Your conversations will appear here.","Keine Charaktere gefunden.":"No characters found.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"No matching content found. Adjust your filters.",
  "Für spätere Bild- oder Videogenerierung.":"For future image or video generation.","Öffentlich sichtbar machen":"Make publicly visible","Wasserzeichen":"Watermark","Dynamisches Cover":"Dynamic cover","Referenzbild hochladen":"Upload reference image","Intro-Video hochladen":"Upload intro video","Auf der Startseite empfohlen werden":"Recommend on the home page",
  "Meine Interessen":"My interests","Inhaltstyp":"Content type","Stimme":"Voice","Mit Stimme":"With voice","Ohne Stimme":"Without voice","Identität":"Identity","Beziehung":"Relationship","Stimmung":"Mood","Perspektive":"Point of view","Thema":"Theme","Wöchentliche Auswahl":"Weekly picks","Beliebte Chats":"Popular chats","Neuerscheinungen":"New releases","Magisch":"Magical","Szenario":"Scenario"
 },
 es: {
  "Für dich":"Para ti","Entdecken":"Descubrir","Erstellen":"Crear","Chats":"Chats","Profil":"Perfil","Einstellungen":"Ajustes","Sprache":"Idioma","Automatisch erkennen":"Detectar automáticamente",
  "Benachrichtigungen":"Notificaciones","Nachrichten":"Mensajes","Alle gelesen":"Marcar todo como leído","Gelesen":"Leído","Löschen":"Eliminar","Zurück":"Atrás","Schließen":"Cerrar","Abbrechen":"Cancelar","Bestätigen":"Confirmar","Speichern":"Guardar","Bearbeiten":"Editar","Suchen":"Buscar","Filter":"Filtros","Anwenden":"Aplicar","Zurücksetzen":"Restablecer",
  "Meine Charaktere":"Mis personajes","Meine Kreationen":"Mis creaciones","Meine Geschichten":"Mis historias","Meine Personas":"Mis personas","Charakter erstellen":"Crear personaje","Geschichte erstellen":"Crear historia","Persona erstellen":"Crear persona","Charakter bearbeiten":"Editar personaje","Profil bearbeiten":"Editar perfil",
  "Name":"Nombre","Alter":"Edad","Geschlecht":"Género","Persönlichkeit":"Personalidad","Hintergrund":"Trasfondo","Hintergrundgeschichte":"Historia","Beschreibung":"Descripción","Einführung":"Introducción","Eröffnung":"Escena inicial","Charaktere":"Personajes","Kategorie":"Categoría","Bild":"Imagen","Profilbild":"Foto de perfil","Titelbild":"Imagen de portada","Hochladen":"Subir","Bild hochladen":"Subir imagen","Video hochladen":"Subir vídeo",
  "Antwortlänge":"Longitud de respuesta","Schreibstil":"Estilo de escritura","Kreativität":"Creatividad","Kurz":"Corto","Normal":"Normal","Lang":"Largo","Natürlich":"Natural","Emotional":"Emocional","Beschreibend":"Descriptivo","Direkt":"Directo","Literarisch":"Literario",
  "Chat-Einstellungen":"Ajustes del chat","Chat-Erlebnis":"Experiencia de chat","Darstellung":"Apariencia","Sonstiges":"Otros","Medien & Assets":"Medios y recursos","Chat-Archiv":"Archivo de chats","Charakter-Gedächtnis":"Memoria del personaje","Beziehungsfortschritt":"Progreso de la relación",
  "Anmelden":"Iniciar sesión","Registrieren":"Registrarse","Abmelden":"Cerrar sesión","Mit Google anmelden":"Continuar con Google","Passwort":"Contraseña","E-Mail":"Correo electrónico","Anzeigename":"Nombre visible","Biografie":"Biografía","Follower":"Seguidores","Folgt":"Siguiendo","Gefällt mir":"Me gusta","Kommentare":"Comentarios","Senden":"Enviar","Teilen":"Compartir",
  "Du hast derzeit keine Benachrichtigungen.":"No tienes notificaciones por ahora.","Benachrichtigungen werden geladen …":"Cargando notificaciones …","Deine Unterhaltungen erscheinen hier.":"Tus conversaciones aparecerán aquí.","Keine Charaktere gefunden.":"No se encontraron personajes.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"No hay contenido coincidente. Ajusta los filtros.",
  "Öffentlich sichtbar machen":"Hacer público","Wasserzeichen":"Marca de agua","Dynamisches Cover":"Portada dinámica","Referenzbild hochladen":"Subir imagen de referencia","Intro-Video hochladen":"Subir vídeo de introducción","Auf der Startseite empfohlen werden":"Recomendar en la página de inicio",
  "Meine Interessen":"Mis intereses","Inhaltstyp":"Tipo de contenido","Stimme":"Voz","Mit Stimme":"Con voz","Ohne Stimme":"Sin voz","Identität":"Identidad","Beziehung":"Relación","Stimmung":"Estado de ánimo","Perspektive":"Perspectiva","Thema":"Tema","Wöchentliche Auswahl":"Selección semanal","Beliebte Chats":"Chats populares","Neuerscheinungen":"Novedades","Magisch":"Mágico","Szenario":"Escenario"
 },
 fr: {
  "Für dich":"Pour vous","Entdecken":"Découvrir","Erstellen":"Créer","Chats":"Discussions","Profil":"Profil","Einstellungen":"Paramètres","Sprache":"Langue","Automatisch erkennen":"Détection automatique",
  "Benachrichtigungen":"Notifications","Nachrichten":"Messages","Alle gelesen":"Tout marquer comme lu","Gelesen":"Lu","Löschen":"Supprimer","Zurück":"Retour","Schließen":"Fermer","Abbrechen":"Annuler","Bestätigen":"Confirmer","Speichern":"Enregistrer","Bearbeiten":"Modifier","Suchen":"Rechercher","Filter":"Filtres","Anwenden":"Appliquer","Zurücksetzen":"Réinitialiser",
  "Meine Charaktere":"Mes personnages","Meine Kreationen":"Mes créations","Meine Geschichten":"Mes histoires","Meine Personas":"Mes personas","Charakter erstellen":"Créer un personnage","Geschichte erstellen":"Créer une histoire","Persona erstellen":"Créer une persona","Charakter bearbeiten":"Modifier le personnage","Profil bearbeiten":"Modifier le profil",
  "Name":"Nom","Alter":"Âge","Geschlecht":"Genre","Persönlichkeit":"Personnalité","Hintergrund":"Contexte","Hintergrundgeschichte":"Histoire","Beschreibung":"Description","Einführung":"Introduction","Eröffnung":"Scène d'ouverture","Charaktere":"Personnages","Kategorie":"Catégorie","Bild":"Image","Profilbild":"Photo de profil","Titelbild":"Image de couverture","Hochladen":"Téléverser","Bild hochladen":"Téléverser une image","Video hochladen":"Téléverser une vidéo",
  "Antwortlänge":"Longueur de réponse","Schreibstil":"Style d’écriture","Kreativität":"Créativité","Kurz":"Court","Normal":"Normal","Lang":"Long","Natürlich":"Naturel","Emotional":"Émotionnel","Beschreibend":"Descriptif","Direkt":"Direct","Literarisch":"Littéraire",
  "Chat-Einstellungen":"Paramètres du chat","Chat-Erlebnis":"Expérience de chat","Darstellung":"Apparence","Sonstiges":"Autres","Medien & Assets":"Médias et ressources","Chat-Archiv":"Archives du chat","Charakter-Gedächtnis":"Mémoire du personnage","Beziehungsfortschritt":"Progression de la relation",
  "Anmelden":"Se connecter","Registrieren":"S’inscrire","Abmelden":"Se déconnecter","Mit Google anmelden":"Continuer avec Google","Passwort":"Mot de passe","E-Mail":"E-mail","Anzeigename":"Nom affiché","Biografie":"Biographie","Follower":"Abonnés","Folgt":"Abonnements","Gefällt mir":"J’aime","Kommentare":"Commentaires","Senden":"Envoyer","Teilen":"Partager",
  "Du hast derzeit keine Benachrichtigungen.":"Vous n’avez aucune notification pour le moment.","Benachrichtigungen werden geladen …":"Chargement des notifications …","Deine Unterhaltungen erscheinen hier.":"Vos conversations apparaîtront ici.","Keine Charaktere gefunden.":"Aucun personnage trouvé.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"Aucun contenu correspondant. Modifiez vos filtres.",
  "Öffentlich sichtbar machen":"Rendre public","Wasserzeichen":"Filigrane","Dynamisches Cover":"Couverture dynamique","Referenzbild hochladen":"Téléverser une image de référence","Intro-Video hochladen":"Téléverser une vidéo d’introduction","Auf der Startseite empfohlen werden":"Recommander sur la page d’accueil",
  "Meine Interessen":"Mes centres d’intérêt","Inhaltstyp":"Type de contenu","Stimme":"Voix","Mit Stimme":"Avec voix","Ohne Stimme":"Sans voix","Identität":"Identité","Beziehung":"Relation","Stimmung":"Ambiance","Perspektive":"Point de vue","Thema":"Thème","Wöchentliche Auswahl":"Sélection hebdomadaire","Beliebte Chats":"Discussions populaires","Neuerscheinungen":"Nouveautés","Magisch":"Magique","Szenario":"Scénario"
 },
 it: {
  "Für dich":"Per te","Entdecken":"Scopri","Erstellen":"Crea","Chats":"Chat","Profil":"Profilo","Einstellungen":"Impostazioni","Sprache":"Lingua","Automatisch erkennen":"Rileva automaticamente",
  "Benachrichtigungen":"Notifiche","Nachrichten":"Messaggi","Alle gelesen":"Segna tutto come letto","Gelesen":"Letto","Löschen":"Elimina","Zurück":"Indietro","Schließen":"Chiudi","Abbrechen":"Annulla","Bestätigen":"Conferma","Speichern":"Salva","Bearbeiten":"Modifica","Suchen":"Cerca","Filter":"Filtri","Anwenden":"Applica","Zurücksetzen":"Reimposta",
  "Meine Charaktere":"I miei personaggi","Meine Kreationen":"Le mie creazioni","Meine Geschichten":"Le mie storie","Meine Personas":"Le mie personas","Charakter erstellen":"Crea personaggio","Geschichte erstellen":"Crea storia","Persona erstellen":"Crea persona","Charakter bearbeiten":"Modifica personaggio","Profil bearbeiten":"Modifica profilo",
  "Name":"Nome","Alter":"Età","Geschlecht":"Genere","Persönlichkeit":"Personalità","Hintergrund":"Contesto","Hintergrundgeschichte":"Storia","Beschreibung":"Descrizione","Einführung":"Introduzione","Eröffnung":"Scena iniziale","Charaktere":"Personaggi","Kategorie":"Categoria","Bild":"Immagine","Profilbild":"Immagine del profilo","Titelbild":"Immagine di copertina","Hochladen":"Carica","Bild hochladen":"Carica immagine","Video hochladen":"Carica video",
  "Antwortlänge":"Lunghezza della risposta","Schreibstil":"Stile di scrittura","Kreativität":"Creatività","Kurz":"Breve","Normal":"Normale","Lang":"Lunga","Natürlich":"Naturale","Emotional":"Emotivo","Beschreibend":"Descrittivo","Direkt":"Diretto","Literarisch":"Letterario",
  "Chat-Einstellungen":"Impostazioni chat","Chat-Erlebnis":"Esperienza chat","Darstellung":"Aspetto","Sonstiges":"Altro","Medien & Assets":"Media e risorse","Chat-Archiv":"Archivio chat","Charakter-Gedächtnis":"Memoria del personaggio","Beziehungsfortschritt":"Progressi della relazione",
  "Anmelden":"Accedi","Registrieren":"Registrati","Abmelden":"Esci","Mit Google anmelden":"Continua con Google","Passwort":"Password","E-Mail":"E-mail","Anzeigename":"Nome visualizzato","Biografie":"Biografia","Biografie":"Biografia","Follower":"Follower","Folgt":"Seguiti","Gefällt mir":"Mi piace","Kommentare":"Commenti","Senden":"Invia","Teilen":"Condividi",
  "Du hast derzeit keine Benachrichtigungen.":"Al momento non hai notifiche.","Benachrichtigungen werden geladen …":"Caricamento notifiche …","Deine Unterhaltungen erscheinen hier.":"Le tue conversazioni appariranno qui.","Keine Charaktere gefunden.":"Nessun personaggio trovato.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"Nessun contenuto corrispondente. Modifica i filtri.",
  "Öffentlich sichtbar machen":"Rendi pubblico","Wasserzeichen":"Filigrana","Dynamisches Cover":"Copertina dinamica","Referenzbild hochladen":"Carica immagine di riferimento","Intro-Video hochladen":"Carica video introduttivo","Auf der Startseite empfohlen werden":"Consiglia nella home page",
  "Meine Interessen":"I miei interessi","Inhaltstyp":"Tipo di contenuto","Stimme":"Voce","Mit Stimme":"Con voce","Ohne Stimme":"Senza voce","Identität":"Identità","Beziehung":"Relazione","Stimmung":"Atmosfera","Perspektive":"Prospettiva","Thema":"Tema","Wöchentliche Auswahl":"Selezione settimanale","Beliebte Chats":"Chat popolari","Neuerscheinungen":"Novità","Magisch":"Magico","Szenario":"Scenario"
 },
 tr: {
  "Für dich":"Senin için","Entdecken":"Keşfet","Erstellen":"Oluştur","Chats":"Sohbetler","Profil":"Profil","Einstellungen":"Ayarlar","Sprache":"Dil","Automatisch erkennen":"Otomatik algıla",
  "Benachrichtigungen":"Bildirimler","Nachrichten":"Mesajlar","Alle gelesen":"Tümünü okundu işaretle","Gelesen":"Okundu","Löschen":"Sil","Zurück":"Geri","Schließen":"Kapat","Abbrechen":"İptal","Bestätigen":"Onayla","Speichern":"Kaydet","Bearbeiten":"Düzenle","Suchen":"Ara","Filter":"Filtreler","Anwenden":"Uygula","Zurücksetzen":"Sıfırla",
  "Meine Charaktere":"Karakterlerim","Meine Kreationen":"Oluşturduklarım","Meine Geschichten":"Hikâyelerim","Meine Personas":"Personalarım","Charakter erstellen":"Karakter oluştur","Geschichte erstellen":"Hikâye oluştur","Persona erstellen":"Persona oluştur","Charakter bearbeiten":"Karakteri düzenle","Profil bearbeiten":"Profili düzenle",
  "Name":"Ad","Alter":"Yaş","Geschlecht":"Cinsiyet","Persönlichkeit":"Kişilik","Hintergrund":"Arka plan","Hintergrundgeschichte":"Geçmiş hikâyesi","Beschreibung":"Açıklama","Einführung":"Tanıtım","Eröffnung":"Açılış sahnesi","Charaktere":"Karakterler","Kategorie":"Kategori","Bild":"Görsel","Profilbild":"Profil fotoğrafı","Titelbild":"Kapak görseli","Hochladen":"Yükle","Bild hochladen":"Görsel yükle","Video hochladen":"Video yükle",
  "Antwortlänge":"Yanıt uzunluğu","Schreibstil":"Yazım tarzı","Kreativität":"Yaratıcılık","Kurz":"Kısa","Normal":"Normal","Lang":"Uzun","Natürlich":"Doğal","Emotional":"Duygusal","Beschreibend":"Betimleyici","Direkt":"Doğrudan","Literarisch":"Edebi",
  "Chat-Einstellungen":"Sohbet ayarları","Chat-Erlebnis":"Sohbet deneyimi","Darstellung":"Görünüm","Sonstiges":"Diğer","Medien & Assets":"Medya ve varlıklar","Chat-Archiv":"Sohbet arşivi","Charakter-Gedächtnis":"Karakter hafızası","Beziehungsfortschritt":"İlişki ilerlemesi",
  "Anmelden":"Giriş yap","Registrieren":"Kaydol","Abmelden":"Çıkış yap","Mit Google anmelden":"Google ile devam et","Passwort":"Şifre","E-Mail":"E-posta","Anzeigename":"Görünen ad","Biografie":"Biyografi","Follower":"Takipçiler","Folgt":"Takip edilenler","Gefällt mir":"Beğen","Kommentare":"Yorumlar","Senden":"Gönder","Teilen":"Paylaş",
  "Du hast derzeit keine Benachrichtigungen.":"Şu anda bildirimin yok.","Benachrichtigungen werden geladen …":"Bildirimler yükleniyor …","Deine Unterhaltungen erscheinen hier.":"Sohbetlerin burada görünecek.","Keine Charaktere gefunden.":"Karakter bulunamadı.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"Eşleşen içerik bulunamadı. Filtrelerini ayarla.",
  "Öffentlich sichtbar machen":"Herkese açık yap","Wasserzeichen":"Filigran","Dynamisches Cover":"Dinamik kapak","Referenzbild hochladen":"Referans görseli yükle","Intro-Video hochladen":"Tanıtım videosu yükle","Auf der Startseite empfohlen werden":"Ana sayfada öner",
  "Meine Interessen":"İlgi alanlarım","Inhaltstyp":"İçerik türü","Stimme":"Ses","Mit Stimme":"Sesli","Ohne Stimme":"Sessiz","Identität":"Kimlik","Beziehung":"İlişki","Stimmung":"Ruh hâli","Perspektive":"Bakış açısı","Thema":"Tema","Wöchentliche Auswahl":"Haftanın seçimi","Beliebte Chats":"Popüler sohbetler","Neuerscheinungen":"Yeni çıkanlar","Magisch":"Büyülü","Szenario":"Senaryo"
 },
 pl: {
  "Für dich":"Dla Ciebie","Entdecken":"Odkrywaj","Erstellen":"Utwórz","Chats":"Czaty","Profil":"Profil","Einstellungen":"Ustawienia","Sprache":"Język","Automatisch erkennen":"Wykryj automatycznie",
  "Benachrichtigungen":"Powiadomienia","Nachrichten":"Wiadomości","Alle gelesen":"Oznacz wszystko jako przeczytane","Gelesen":"Przeczytane","Löschen":"Usuń","Zurück":"Wstecz","Schließen":"Zamknij","Abbrechen":"Anuluj","Bestätigen":"Potwierdź","Speichern":"Zapisz","Bearbeiten":"Edytuj","Suchen":"Szukaj","Filter":"Filtry","Anwenden":"Zastosuj","Zurücksetzen":"Resetuj",
  "Meine Charaktere":"Moje postacie","Meine Kreationen":"Moje kreacje","Meine Geschichten":"Moje historie","Meine Personas":"Moje persony","Charakter erstellen":"Utwórz postać","Geschichte erstellen":"Utwórz historię","Persona erstellen":"Utwórz personę","Charakter bearbeiten":"Edytuj postać","Profil bearbeiten":"Edytuj profil",
  "Name":"Nazwa","Alter":"Wiek","Geschlecht":"Płeć","Persönlichkeit":"Osobowość","Hintergrund":"Tło","Hintergrundgeschichte":"Historia postaci","Beschreibung":"Opis","Einführung":"Wprowadzenie","Eröffnung":"Scena otwierająca","Charaktere":"Postacie","Kategorie":"Kategoria","Bild":"Obraz","Profilbild":"Zdjęcie profilowe","Titelbild":"Zdjęcie w tle","Hochladen":"Prześlij","Bild hochladen":"Prześlij obraz","Video hochladen":"Prześlij film",
  "Antwortlänge":"Długość odpowiedzi","Schreibstil":"Styl pisania","Kreativität":"Kreatywność","Kurz":"Krótka","Normal":"Normalna","Lang":"Długa","Natürlich":"Naturalny","Emotional":"Emocjonalny","Beschreibend":"Opisowy","Direkt":"Bezpośredni","Literarisch":"Literacki",
  "Chat-Einstellungen":"Ustawienia czatu","Chat-Erlebnis":"Doświadczenie czatu","Darstellung":"Wygląd","Sonstiges":"Inne","Medien & Assets":"Media i zasoby","Chat-Archiv":"Archiwum czatu","Charakter-Gedächtnis":"Pamięć postaci","Beziehungsfortschritt":"Postęp relacji",
  "Anmelden":"Zaloguj się","Registrieren":"Zarejestruj się","Abmelden":"Wyloguj się","Mit Google anmelden":"Kontynuuj z Google","Passwort":"Hasło","E-Mail":"E-mail","Anzeigename":"Nazwa wyświetlana","Biografie":"Biografia","Biografie":"Biografia","Follower":"Obserwujący","Folgt":"Obserwowani","Gefällt mir":"Lubię to","Kommentare":"Komentarze","Senden":"Wyślij","Teilen":"Udostępnij",
  "Du hast derzeit keine Benachrichtigungen.":"Nie masz obecnie powiadomień.","Benachrichtigungen werden geladen …":"Ładowanie powiadomień …","Deine Unterhaltungen erscheinen hier.":"Tutaj pojawią się Twoje rozmowy.","Keine Charaktere gefunden.":"Nie znaleziono postaci.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"Brak pasujących treści. Zmień filtry.",
  "Öffentlich sichtbar machen":"Ustaw jako publiczne","Wasserzeichen":"Znak wodny","Dynamisches Cover":"Dynamiczna okładka","Referenzbild hochladen":"Prześlij obraz referencyjny","Intro-Video hochladen":"Prześlij film wprowadzający","Auf der Startseite empfohlen werden":"Polecaj na stronie głównej",
  "Meine Interessen":"Moje zainteresowania","Inhaltstyp":"Typ treści","Stimme":"Głos","Mit Stimme":"Z głosem","Ohne Stimme":"Bez głosu","Identität":"Tożsamość","Beziehung":"Relacja","Stimmung":"Nastrój","Perspektive":"Perspektywa","Thema":"Temat","Wöchentliche Auswahl":"Wybór tygodnia","Beliebte Chats":"Popularne czaty","Neuerscheinungen":"Nowości","Magisch":"Magiczny","Szenario":"Scenariusz"
 },
 pt: {
  "Für dich":"Para ti","Entdecken":"Descobrir","Erstellen":"Criar","Chats":"Conversas","Profil":"Perfil","Einstellungen":"Definições","Sprache":"Idioma","Automatisch erkennen":"Detetar automaticamente",
  "Benachrichtigungen":"Notificações","Nachrichten":"Mensagens","Alle gelesen":"Marcar tudo como lido","Gelesen":"Lido","Löschen":"Eliminar","Zurück":"Voltar","Schließen":"Fechar","Abbrechen":"Cancelar","Bestätigen":"Confirmar","Speichern":"Guardar","Bearbeiten":"Editar","Suchen":"Pesquisar","Filter":"Filtros","Anwenden":"Aplicar","Zurücksetzen":"Repor",
  "Meine Charaktere":"As minhas personagens","Meine Kreationen":"As minhas criações","Meine Geschichten":"As minhas histórias","Meine Personas":"As minhas personas","Charakter erstellen":"Criar personagem","Geschichte erstellen":"Criar história","Persona erstellen":"Criar persona","Charakter bearbeiten":"Editar personagem","Profil bearbeiten":"Editar perfil",
  "Name":"Nome","Alter":"Idade","Geschlecht":"Género","Persönlichkeit":"Personalidade","Hintergrund":"Contexto","Hintergrundgeschichte":"História","Beschreibung":"Descrição","Einführung":"Introdução","Eröffnung":"Cena inicial","Charaktere":"Personagens","Kategorie":"Categoria","Bild":"Imagem","Profilbild":"Fotografia de perfil","Titelbild":"Imagem de capa","Hochladen":"Carregar","Bild hochladen":"Carregar imagem","Video hochladen":"Carregar vídeo",
  "Antwortlänge":"Tamanho da resposta","Schreibstil":"Estilo de escrita","Kreativität":"Criatividade","Kurz":"Curta","Normal":"Normal","Lang":"Longa","Natürlich":"Natural","Emotional":"Emocional","Beschreibend":"Descritivo","Direkt":"Direto","Literarisch":"Literário",
  "Chat-Einstellungen":"Definições do chat","Chat-Erlebnis":"Experiência de chat","Darstellung":"Aspeto","Sonstiges":"Outros","Medien & Assets":"Multimédia e recursos","Chat-Archiv":"Arquivo de chats","Charakter-Gedächtnis":"Memória da personagem","Beziehungsfortschritt":"Progresso da relação",
  "Anmelden":"Entrar","Registrieren":"Registar","Abmelden":"Sair","Mit Google anmelden":"Continuar com Google","Passwort":"Palavra-passe","E-Mail":"E-mail","Anzeigename":"Nome apresentado","Biografie":"Biografia","Follower":"Seguidores","Folgt":"A seguir","Gefällt mir":"Gosto","Kommentare":"Comentários","Senden":"Enviar","Teilen":"Partilhar",
  "Du hast derzeit keine Benachrichtigungen.":"Não tens notificações neste momento.","Benachrichtigungen werden geladen …":"A carregar notificações …","Deine Unterhaltungen erscheinen hier.":"As tuas conversas aparecerão aqui.","Keine Charaktere gefunden.":"Não foram encontradas personagens.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"Não existem conteúdos correspondentes. Ajusta os filtros.",
  "Öffentlich sichtbar machen":"Tornar público","Wasserzeichen":"Marca de água","Dynamisches Cover":"Capa dinâmica","Referenzbild hochladen":"Carregar imagem de referência","Intro-Video hochladen":"Carregar vídeo de introdução","Auf der Startseite empfohlen werden":"Recomendar na página inicial",
  "Meine Interessen":"Os meus interesses","Inhaltstyp":"Tipo de conteúdo","Stimme":"Voz","Mit Stimme":"Com voz","Ohne Stimme":"Sem voz","Identität":"Identidade","Beziehung":"Relação","Stimmung":"Ambiente","Perspektive":"Perspetiva","Thema":"Tema","Wöchentliche Auswahl":"Seleção semanal","Beliebte Chats":"Conversas populares","Neuerscheinungen":"Novidades","Magisch":"Mágico","Szenario":"Cenário"
 },
 ru: {
  "Für dich":"Для вас","Entdecken":"Обзор","Erstellen":"Создать","Chats":"Чаты","Profil":"Профиль","Einstellungen":"Настройки","Sprache":"Язык","Automatisch erkennen":"Определять автоматически",
  "Benachrichtigungen":"Уведомления","Nachrichten":"Сообщения","Alle gelesen":"Отметить всё как прочитанное","Gelesen":"Прочитано","Löschen":"Удалить","Zurück":"Назад","Schließen":"Закрыть","Abbrechen":"Отмена","Bestätigen":"Подтвердить","Speichern":"Сохранить","Bearbeiten":"Изменить","Suchen":"Поиск","Filter":"Фильтры","Anwenden":"Применить","Zurücksetzen":"Сбросить",
  "Meine Charaktere":"Мои персонажи","Meine Kreationen":"Мои работы","Meine Geschichten":"Мои истории","Meine Personas":"Мои персоны","Charakter erstellen":"Создать персонажа","Geschichte erstellen":"Создать историю","Persona erstellen":"Создать персону","Charakter bearbeiten":"Редактировать персонажа","Profil bearbeiten":"Редактировать профиль",
  "Name":"Имя","Alter":"Возраст","Geschlecht":"Пол","Persönlichkeit":"Личность","Hintergrund":"Предыстория","Hintergrundgeschichte":"История персонажа","Beschreibung":"Описание","Einführung":"Введение","Eröffnung":"Начальная сцена","Charaktere":"Персонажи","Kategorie":"Категория","Bild":"Изображение","Profilbild":"Фото профиля","Titelbild":"Обложка профиля","Hochladen":"Загрузить","Bild hochladen":"Загрузить изображение","Video hochladen":"Загрузить видео",
  "Antwortlänge":"Длина ответа","Schreibstil":"Стиль письма","Kreativität":"Креативность","Kurz":"Короткий","Normal":"Обычный","Lang":"Длинный","Natürlich":"Естественный","Emotional":"Эмоциональный","Beschreibend":"Описательный","Direkt":"Прямой","Literarisch":"Литературный",
  "Chat-Einstellungen":"Настройки чата","Chat-Erlebnis":"Общение","Darstellung":"Внешний вид","Sonstiges":"Прочее","Medien & Assets":"Медиа и ресурсы","Chat-Archiv":"Архив чатов","Charakter-Gedächtnis":"Память персонажа","Beziehungsfortschritt":"Развитие отношений",
  "Anmelden":"Войти","Registrieren":"Зарегистрироваться","Abmelden":"Выйти","Mit Google anmelden":"Продолжить с Google","Passwort":"Пароль","E-Mail":"Электронная почта","Anzeigename":"Отображаемое имя","Biografie":"Биография","Follower":"Подписчики","Folgt":"Подписки","Gefällt mir":"Нравится","Kommentare":"Комментарии","Senden":"Отправить","Teilen":"Поделиться",
  "Du hast derzeit keine Benachrichtigungen.":"Сейчас у вас нет уведомлений.","Benachrichtigungen werden geladen …":"Загрузка уведомлений …","Deine Unterhaltungen erscheinen hier.":"Здесь появятся ваши беседы.","Keine Charaktere gefunden.":"Персонажи не найдены.","Keine passenden Inhalte gefunden. Passe deine Filter an.":"Подходящий контент не найден. Измените фильтры.",
  "Öffentlich sichtbar machen":"Сделать общедоступным","Wasserzeichen":"Водяной знак","Dynamisches Cover":"Динамическая обложка","Referenzbild hochladen":"Загрузить референсное изображение","Intro-Video hochladen":"Загрузить вступительное видео","Auf der Startseite empfohlen werden":"Рекомендовать на главной странице",
  "Meine Interessen":"Мои интересы","Inhaltstyp":"Тип контента","Stimme":"Голос","Mit Stimme":"С голосом","Ohne Stimme":"Без голоса","Identität":"Идентичность","Beziehung":"Отношения","Stimmung":"Настроение","Perspektive":"Точка зрения","Thema":"Тема","Wöchentliche Auswahl":"Выбор недели","Beliebte Chats":"Популярные чаты","Neuerscheinungen":"Новинки","Magisch":"Магия","Szenario":"Сценарий"
 }
};
for (const [language, entries] of Object.entries(COMMON_UI_TRANSLATIONS)) {
 UI_TRANSLATIONS[language] = Object.assign({}, UI_TRANSLATIONS[language] || {}, entries);
}


// Vollständige automatische Übersetzung aller sichtbaren App-Texte mit Supabase noir-translate.
let activeLanguage = loadJSON("noir_language", "auto") || "auto";
if (activeLanguage !== "auto" && !SUPPORTED_LANGUAGES.includes(activeLanguage)) activeLanguage = "auto";
function getActiveTranslationLanguage() {
  if (activeLanguage !== "auto") return activeLanguage;
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language || "de"];
  for (const candidate of candidates) {
    const code = String(candidate || "").toLowerCase().split("-")[0];
    if (SUPPORTED_LANGUAGES.includes(code)) return code;
  }
  return "de";
}

/* Englische Discover-Bezeichnungen zusätzlich als Ausgangstexte erkennen.
   So werden auch bereits englisch beschriftete Bereiche in jede App-Sprache übersetzt. */
const NOIR_DISCOVER_LABEL_TRANSLATIONS = {
  de: {"For you":"Für dich","Weekly picks":"Wöchentliche Auswahl","Popular chats":"Beliebte Chats","Rising star":"Aufsteigender Stern","All-time favorites":"Absolute Favoriten","New releases":"Neuerscheinungen","Magical":"Magisch","Scenario":"Szenario","Protective mafia":"Beschützende Mafia","6 Inhalte":"6 Inhalte"},
  en: {"For you":"For you","Weekly picks":"Weekly picks","Popular chats":"Popular chats","Rising star":"Rising star","All-time favorites":"All-time favorites","New releases":"New releases","Magical":"Magical","Scenario":"Scenario","Protective mafia":"Protective mafia","6 Inhalte":"6 contents"},
  es: {"For you":"Para ti","Weekly picks":"Selección semanal","Popular chats":"Chats populares","Rising star":"Estrella en ascenso","All-time favorites":"Favoritos de todos los tiempos","New releases":"Novedades","Magical":"Mágico","Scenario":"Escenario","Protective mafia":"Mafia protectora","6 Inhalte":"6 contenidos"},
  fr: {"For you":"Pour vous","Weekly picks":"Sélection hebdomadaire","Popular chats":"Discussions populaires","Rising star":"Étoile montante","All-time favorites":"Favoris de tous les temps","New releases":"Nouveautés","Magical":"Magique","Scenario":"Scénario","Protective mafia":"Mafia protectrice","6 Inhalte":"6 contenus"},
  it: {"For you":"Per te","Weekly picks":"Selezione settimanale","Popular chats":"Chat popolari","Rising star":"Stella nascente","All-time favorites":"Preferiti di sempre","New releases":"Novità","Magical":"Magico","Scenario":"Scenario","Protective mafia":"Mafia protettiva","6 Inhalte":"6 contenuti"},
  tr: {"For you":"Senin için","Weekly picks":"Haftanın seçimi","Popular chats":"Popüler sohbetler","Rising star":"Yükselen yıldız","All-time favorites":"Tüm zamanların favorileri","New releases":"Yeni çıkanlar","Magical":"Büyülü","Scenario":"Senaryo","Protective mafia":"Koruyucu mafya","6 Inhalte":"6 içerik"},
  pl: {"For you":"Dla Ciebie","Weekly picks":"Wybór tygodnia","Popular chats":"Popularne czaty","Rising star":"Wschodząca gwiazda","All-time favorites":"Ulubione wszech czasów","New releases":"Nowości","Magical":"Magiczny","Scenario":"Scenariusz","Protective mafia":"Opiekuńcza mafia","6 Inhalte":"6 treści"},
  pt: {"For you":"Para ti","Weekly picks":"Seleção da semana","Popular chats":"Conversas populares","Rising star":"Estrela em ascensão","All-time favorites":"Favoritos de sempre","New releases":"Novidades","Magical":"Mágico","Scenario":"Cenário","Protective mafia":"Máfia protetora","6 Inhalte":"6 conteúdos"},
  ru: {"For you":"Для вас","Weekly picks":"Выбор недели","Popular chats":"Популярные чаты","Rising star":"Восходящая звезда","All-time favorites":"Избранное за всё время","New releases":"Новинки","Magical":"Магический","Scenario":"Сценарий","Protective mafia":"Защитная мафия","6 Inhalte":"6 материалов"}
};
for (const [language, entries] of Object.entries(NOIR_DISCOVER_LABEL_TRANSLATIONS)) {
  Object.assign(UI_TRANSLATIONS[language] || (UI_TRANSLATIONS[language] = {}), entries);
}

const noirTranslationOriginals = new WeakMap();
const noirTranslationOutputs = new WeakMap();
const noirTranslationAttributeOriginals = new WeakMap();
const noirTranslationCacheKey = "noir_ui_translation_cache_v6";
let noirTranslationCache = loadJSON(noirTranslationCacheKey, {}) || {};
let noirTranslationRun = false;
let noirTranslationRescanRequested = false;
let noirTranslationClickTimer = null;
const NOIR_TRANSLATION_DEBOUNCE_MS = 130;
const NOIR_TRANSLATION_SKIP = [
  "script","style","noscript","code","pre","svg","textarea","input","[data-no-translate]",".noir-no-translate","#chatName",
  
].join(",");
const noirTranslationDictionaryIndexes = new WeakMap();
function getTranslationEntry(source, dictionary) {
  const key = String(source ?? "").trim();
  if (!key) return undefined;
  if (Object.prototype.hasOwnProperty.call(dictionary, key)) return dictionary[key];

  // Vorbereiteter Kleinschreibungs-Index vermeidet wiederholtes Durchsuchen
  // sämtlicher Wörterbucheinträge bei jedem einzelnen UI-Text.
  let index = noirTranslationDictionaryIndexes.get(dictionary);
  if (!index) {
    index = new Map(Object.entries(dictionary).map(([label, value]) => [label.toLocaleLowerCase(), value]));
    noirTranslationDictionaryIndexes.set(dictionary, index);
  }

  const punctuation = key.match(/^(.+?)(\s*[:：!?…])$/);
  if (punctuation) {
    if (Object.prototype.hasOwnProperty.call(dictionary, punctuation[1])) {
      return dictionary[punctuation[1]] + punctuation[2];
    }
    const base = index.get(punctuation[1].toLocaleLowerCase());
    if (base !== undefined) return base + punctuation[2];
  }
  return index.get(key.toLocaleLowerCase());
}
function translationIsVisible(element) {
  if (!element || !element.isConnected) return false;

  // Optionstexte haben je nach Browser keine eigenen Layout-Rechtecke.
  // Entscheidend ist deshalb, ob das zugehörige Auswahlfeld sichtbar ist.
  if (element.tagName === "OPTION") {
    const select = element.closest("select");
    return Boolean(select && select.isConnected && select.getClientRects().length);
  }

  return Boolean(element.getClientRects().length);
}
function translateInterface(root = document.body) {
  if (!root) return;

  // Während einer laufenden Anfrage einen erneuten Scan vormerken,
  // statt den Aufruf stillschweigend zu verlieren.
  if (noirTranslationRun) {
    noirTranslationRescanRequested = true;
    return;
  }

  const lang = getActiveTranslationLanguage();
  document.documentElement.lang = lang;
  const dictionary = UI_TRANSLATIONS[lang] || {};
  const pending = new Map();

  const originalPageTitle = document.documentElement.dataset.noirOriginalTitle || document.title;
  document.documentElement.dataset.noirOriginalTitle = originalPageTitle;
  const addPending = (source, target) => {
    const trimmed = String(source || "").trim();
    if (!trimmed || trimmed.length > 1200) return;

    // Die Inhaltszahl ist dynamisch und wird deshalb unabhängig von der
    // konkreten Zahl übersetzt (z. B. 6 Inhalte, 12 Inhalte).
    const contentCount = trimmed.match(/^(\d+)\s+Inhalte$/i);
    if (contentCount) {
      const labels = {de:"Inhalte",en:"contents",es:"contenidos",fr:"contenus",it:"contenuti",tr:"içerik",pl:"treści",pt:"conteúdos",ru:"материалов"};
      target.apply(contentCount[1] + " " + (labels[lang] || "Inhalte"));
      return;
    }

    const cacheKey = lang + "|" + trimmed;
    if (typeof noirTranslationCache[cacheKey] === "string") {
      target.apply(noirTranslationCache[cacheKey]);
      return;
    }

    const known = getTranslationEntry(trimmed, dictionary);
    if (known !== undefined) {
      target.apply(known);
      return;
    }

    if (!pending.has(trimmed)) pending.set(trimmed, []);
    pending.get(trimmed).push(target);
  };

  addPending(originalPageTitle, {
    apply(translated) {
      if (document.title === originalPageTitle || document.title === translated) document.title = translated;
    }
  });

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || parent.closest(NOIR_TRANSLATION_SKIP) || !translationIsVisible(parent)) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const current = node.nodeValue || "";
    let original = noirTranslationOriginals.get(node);
    const previousOutput = noirTranslationOutputs.get(node);

    if (original === undefined || (previousOutput !== undefined && current !== previousOutput)) {
      original = current;
      noirTranslationOriginals.set(node, original);
    }
    if (!original.trim()) continue;

    const leading = original.match(/^\s*/)?.[0] || "";
    const trailing = original.match(/\s*$/)?.[0] || "";

    addPending(original, {
      apply(translated) {
        if (!node.isConnected) return;
        const now = node.nodeValue || "";
        if (now !== original && now !== previousOutput) return;
        const output = leading + translated + trailing;
        if (now === output) return;
        node.nodeValue = output;
        noirTranslationOutputs.set(node, output);
      }
    });
  }

  const elements = root.querySelectorAll
    ? root.querySelectorAll("[placeholder],[aria-label],[aria-description],[title],[alt],[data-tooltip],[data-hint],[data-original-title],button[value],input[type='button'][value],input[type='submit'][value]")
    : [];

  elements.forEach(element => {
    if (!translationIsVisible(element)) return;

    // Formularfelder bleiben als Eingabeinhalt unverändert, aber ihre
    // Platzhalter und zugänglichen Beschriftungen müssen übersetzt werden.
    const blocked = element.closest(NOIR_TRANSLATION_SKIP);
    const isFormControl = element.matches("textarea,input");
    if (blocked && !(blocked === element && isFormControl)) return;

    for (const attribute of ["placeholder", "aria-label", "aria-description", "title", "alt", "data-tooltip", "data-hint", "data-original-title", ...(element.matches("button[value],input[type='button'][value],input[type='submit'][value]") ? ["value"] : [])]) {
      if (!element.hasAttribute(attribute)) continue;

      let originals = noirTranslationAttributeOriginals.get(element);
      if (!originals) {
        originals = {};
        noirTranslationAttributeOriginals.set(element, originals);
      }

      const current = element.getAttribute(attribute) || "";
      if (originals[attribute] === undefined) originals[attribute] = current;
      const original = originals[attribute];

      addPending(original, {
        apply(translated) {
          if (!element.isConnected) return;
          const now = element.getAttribute(attribute) || "";
          if (now !== original && now !== translated) return;
          if (now === translated) return;
          element.setAttribute(attribute, translated);
        }
      });
    }
  });

  if (!noirUser || !supabaseClient || pending.size === 0) return;

  noirTranslationRun = true;

  (async () => {
    // Alle sichtbaren UI-Texte verarbeiten; in kleinen Batches bleiben
    // auch umfangreiche Erstellungsformulare innerhalb der API-Grenzen.
    const entries = Array.from(pending.entries());
    const batches = [];
    let currentBatch = [];
    let currentChars = 0;
    for (const entry of entries) {
      const size = entry[0].length;
      if (currentBatch.length >= 30 || (currentBatch.length && currentChars + size > 12000)) {
        batches.push(currentBatch);
        currentBatch = [];
        currentChars = 0;
      }
      currentBatch.push(entry);
      currentChars += size;
    }
    if (currentBatch.length) batches.push(currentBatch);

    try {
      // Zwei kleine Übersetzungsanfragen dürfen parallel laufen. So warten
      // umfangreiche Seiten nicht mehr Batch für Batch hintereinander.
      let nextBatchIndex = 0;
      const translateNextBatch = async () => {
        while (nextBatchIndex < batches.length && noirUser && supabaseClient) {
          const batch = batches[nextBatchIndex++];
          try {
            const { data, error } = await supabaseClient.functions.invoke("noir-translate", {
              body: {
                texts: batch.map(([source]) => source),
                target_lang: lang.toUpperCase()
              }
            });

            if (error) throw error;
            const translations = data?.translations;
            if (!Array.isArray(translations) || translations.length !== batch.length) {
              throw new Error("Unvollständige Übersetzungsantwort");
            }

            batch.forEach(([source, targets], index) => {
              const translated = String(translations[index] ?? "").trim();
              if (!translated) return;
              noirTranslationCache[lang + "|" + source] = translated;
              targets.forEach(target => {
                try {
                  if (target && typeof target.apply === "function") target.apply(translated);
                } catch (applyError) {
                  console.warn("NOIR: Übersetzung konnte nicht angewendet werden:", applyError);
                }
              });
            });
          } catch (batchError) {
            console.warn("NOIR Übersetzungsgruppe vorübergehend nicht verfügbar:", batchError);
          }
        }
      };
      await Promise.all(
        Array.from({ length: Math.min(2, batches.length) }, () => translateNextBatch())
      );
    } catch (error) {
      console.warn("NOIR Sprachübersetzung vorübergehend nicht verfügbar:", error);
    } finally {
      const cacheEntries = Object.entries(noirTranslationCache);
      if (cacheEntries.length > 900) {
        noirTranslationCache = Object.fromEntries(cacheEntries.slice(-700));
      }
      saveJSON(noirTranslationCacheKey, noirTranslationCache);
      noirTranslationRun = false;

      if (noirTranslationRescanRequested) {
        noirTranslationRescanRequested = false;
        setTimeout(() => translateInterface(document.body), 120);
      }
    }
  })();
}
function bindLanguageTranslationEvents() {
  if (document.body.dataset.noirLanguageEvents === "bound") return;
  document.body.dataset.noirLanguageEvents = "bound";

  // Nur den tatsächlich geänderten Bereich übersetzen. Die komplette Seite
  // wird nicht mehr nach jedem Klick oder jeder Tastatureingabe durchsucht.
  let translationRoot = null;
  let translationTimer = null;

  const scheduleTranslation = (candidate) => {
    if (!getActiveTranslationLanguage()) return;
    let root = candidate?.nodeType === Node.ELEMENT_NODE
      ? candidate
      : candidate?.parentElement;
    if (!root || !root.isConnected) root = document.body;

    if (!translationRoot) {
      translationRoot = root;
    } else if (translationRoot.contains(root)) {
      // Der vorhandene Bereich deckt den neuen Bereich bereits ab.
    } else if (root.contains(translationRoot)) {
      translationRoot = root;
    } else {
      // Mehrere gleichzeitig geänderte Bereiche in einem gemeinsamen
      // übergeordneten Element zusammenfassen und nur einmal scannen.
      let common = translationRoot;
      while (common && !common.contains(root)) common = common.parentElement;
      translationRoot = common || document.body;
    }

    clearTimeout(translationTimer);
    translationTimer = setTimeout(() => {
      const target = translationRoot || document.body;
      translationRoot = null;
      translateInterface(target);
    }, 50);
  };

  if (window.MutationObserver && !window.__noirTranslationObserver) {
    window.__noirTranslationObserver = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "childList" && record.addedNodes.length) {
          record.addedNodes.forEach(node => scheduleTranslation(node));
        } else if (record.type === "attributes") {
          scheduleTranslation(record.target);
        }
      }
    });

    // Nur neue Inhalte und sichtbare Dialog-/Bereichswechsel beobachten.
    // Eingaben, Textänderungen und Übersetzungsattribute lösen keine
    // vollständigen Seitenscans mehr aus.
    window.__noirTranslationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open", "hidden"]
    });
  }
}

function getGlobalSettingsHTML() {
  return `
    <div class="setting-group language-setting">
      <label for="noirLanguage">🌐 Sprache / Language</label>
      <select id="noirLanguage">
        <option value="auto">Automatisch erkennen</option>
        ${SUPPORTED_LANGUAGES.map(code => `<option value="${code}">${LANGUAGE_NAMES[code]}</option>`).join("")}
      </select>
      <p class="settings-note">Die App übernimmt nach Möglichkeit die Sprache deines Geräts. Du kannst sie jederzeit ändern.</p>
    </div>
    <div class="setting-group">
      <label for="globalCreativity">Kreativität: <span id="globalCreativityValue">${Number(globalSettings.creativity)}</span>%</label>
      <input id="globalCreativity" type="range" min="0" max="100" value="${Number(globalSettings.creativity)}">
    </div>
    <div class="setting-group">
      <label for="globalResponseLength">Antwortlänge</label>
      <select id="globalResponseLength">
        <option value="short">Kurz</option><option value="normal">Normal</option><option value="long">Lang</option>
      </select>
    </div>
    <div class="setting-group">
      <label for="globalWritingStyle">Schreibstil</label>
      <select id="globalWritingStyle">
        <option value="Natürlich">Natürlich</option><option value="Emotional">Emotional</option>
        <option value="Beschreibend">Beschreibend</option><option value="Direkt">Direkt</option>
        <option value="Literarisch">Literarisch</option>
      </select>
    </div>
  `;
}
function renderGlobalSettings() {
  const container = $("generalSettings");
  if (!container) return;

  container.innerHTML = getGlobalSettingsHTML();
  const languageSelect = $("noirLanguage");
  if (languageSelect) {
    languageSelect.value = activeLanguage;
    languageSelect.addEventListener("change", event => {
      activeLanguage = event.target.value;
      saveJSON("noir_language", activeLanguage);
      toast("Sprache gespeichert. NOIR AI wird neu geladen …");
      setTimeout(() => location.reload(), 250);
    });
  }
  renderAdminPanel();

  const privacySection = document.createElement("section");
  privacySection.className = "privacy-settings-section";
  privacySection.innerHTML = '<h3>Datenschutz</h3><p>Sieh dir die aktuellen Datenschutzhinweise an und informiere dich über gespeicherte Daten und deine Rechte.</p><div class="privacy-settings-actions"><a href="./datenschutz.html" target="_blank" rel="noopener noreferrer">Datenschutzhinweise öffnen</a><button type="button" id="openPrivacyInfoBtn" class="secondary-btn">Datenschutzbestätigung ansehen</button></div>';
  container.appendChild(privacySection);
  $("openPrivacyInfoBtn")?.addEventListener("click", openPrivacyInformation);

  $("globalResponseLength").value =
    globalSettings.responseLength || "normal";

  $("globalWritingStyle").value =
    globalSettings.writingStyle || "Natürlich";

  $("globalCreativity")?.addEventListener("input", (event) => {
    globalSettings.creativity = Number(event.target.value);

    $("globalCreativityValue").textContent =
      String(globalSettings.creativity);

    saveGlobalSettings();
  });

  $("globalResponseLength")?.addEventListener("change", (event) => {
    globalSettings.responseLength = event.target.value;
    saveGlobalSettings();
  });

  $("globalWritingStyle")?.addEventListener("change", (event) => {
    globalSettings.writingStyle = event.target.value;
    saveGlobalSettings();
  });
}

function renderChatSettings() {
  const container = $("chatSettingsContent");
  if (!container || !activeCharacter) return;

  const id = String(activeCharacter.local_id || activeCharacter.id);
  const settings = getSettingsForCharacter(id);
  const toggle = (key, label, checked = false) => `
    <label class="setting-toggle">
      <input type="checkbox" data-setting="${key}" ${settings[key] ?? checked ? "checked" : ""}>
      <span>${label}</span>
    </label>`;
  const select = (key, label, options) => `
    <div class="setting-group"><label for="setting-${key}">${label}</label>
    <select id="setting-${key}" data-setting="${key}">
      ${options.map(([value, name]) => `<option value="${value}">${name}</option>`).join("")}
    </select></div>`;

  container.innerHTML = `
    <nav class="chat-settings-tabs" aria-label="Chat-Einstellungsbereiche">
      <button type="button" class="active" data-settings-tab="experience">Chat-Erlebnis</button>
      <button type="button" data-settings-tab="archive">Chat-Archiv</button>
      <button type="button" data-settings-tab="media">Medien &amp; Assets</button>
      <button type="button" data-settings-tab="appearance">Darstellung</button>
      <button type="button" data-settings-tab="other">Sonstiges</button>
    </nav>
    <section class="chat-settings-panel active" data-settings-panel="experience">
      <h3>Chat-Erlebnis</h3>
      ${select("writingStyle","Gesprächsstil",[["Natürlich","Natürlich"],["Emotional","Emotional"],["Beschreibend","Beschreibend"],["Direkt","Direkt"],["Literarisch","Literarisch"],["Rollenspiel","Rollenspiel"]])}
      <div class="noir-setting-card temperature-card">
        <div class="noir-setting-heading"><label for="characterCreativity">Temperatur</label><strong class="noir-value" id="characterCreativityValue">${(Number(settings.creativity) / 100).toFixed(2)}</strong></div>
        <input id="characterCreativity" type="range" min="0" max="200" step="1" value="${Math.round(Number(settings.creativity) * 2)}" aria-label="Temperatur von 0 bis 2">
        <div class="noir-range-labels"><span>Starr</span><button type="button" id="resetCharacterCreativity">Zurücksetzen</button><span>Kreativ</span></div>
        <p class="settings-note">Bestimmt, wie frei und abwechslungsreich der Charakter antwortet. Niedrige Werte halten Antworten sachlicher, höhere Werte machen sie kreativer.</p>
      </div>
      <div class="noir-setting-card response-length-card">
        <div class="noir-setting-heading"><label for="setting-maxWords">Maximale Länge der Antwort (Wörter)</label><strong class="noir-value" id="maxWordsValue">${settings.maxWords || 220}</strong></div>
        <input id="setting-maxWords" data-setting="maxWords" type="range" min="30" max="500" step="10" value="${Math.max(30, Math.min(500, Number(settings.maxWords || 220)))}">
        <div class="noir-range-labels"><span>30</span><span>500</span></div>
        <label class="setting-toggle noir-auto-length"><input type="checkbox" data-setting="autoResponseLength" ${settings.autoResponseLength !== false ? "checked" : ""}><span>Automatische Nachrichtenlänge</span></label>
        <p class="settings-note">Bei automatischer Länge passt NOIR die Antwort an die jeweilige Szene und den Gesprächsverlauf an.</p>
      </div>
      ${toggle("relationshipEnabled","Beziehungsentwicklung aktivieren",true)}
      ${toggle("storyEnabled","Geschichtenmodus aktivieren")}
      ${toggle("memoryEnabled","Charakter-Gedächtnis verwenden",true)}
      <p class="settings-note" id="chatSettingsSaveStatus" role="status">Änderungen werden automatisch für diesen Charakter gespeichert und bei deiner nächsten Nachricht berücksichtigt.</p>
    </section>
    <section class="chat-settings-panel" data-settings-panel="archive" hidden>
      <h3>Chat-Archiv</h3>
      <button type="button" id="restoreOriginalCharacterBtn">Ursprünglichen Charakter wiederherstellen</button>
      <div class="setting-group"><label for="archiveSearchInput">Chatverlauf durchsuchen</label><input id="archiveSearchInput" type="search" placeholder="Wort oder Satz eingeben"><button type="button" id="archiveSearchBtn">Im Chat suchen</button></div>
      <button type="button" id="saveArchiveMemoryBtn">Erinnerung speichern</button>
      <button type="button" id="pinLastMessageBtn">Letzte Nachricht anpinnen</button>
      <div id="pinnedMessagesInfo" class="settings-note"></div>
    </section>
    <section class="chat-settings-panel" data-settings-panel="media" hidden>
      <h3>Medien und Assets</h3>
      ${toggle("autoVideo","Meine Momente – Videos automatisch erstellen")}
      ${toggle("autoImages","Bilder automatisch erstellen")}
      <p class="settings-note">Automatische Bild- und Videogenerierung sowie Sprachwiedergabe sind noch nicht angebunden. Diese Funktionen werden erst aktiviert, wenn ein sicherer, ausdrücklich kostenloser Dienst integriert ist. Es werden derzeit keine kostenpflichtigen Anfragen ausgelöst.</p>
    </section>
    <section class="chat-settings-panel" data-settings-panel="appearance" hidden>
      <h3>Darstellung des Chats</h3>
      ${select("bubbleStyle","Sprechblasenstil",[["classic","Klassisch"],["rounded","Abgerundet"],["minimal","Minimal"]])}
      <div class="setting-group"><label for="setting-fontSize">Schriftgröße</label><input id="setting-fontSize" data-setting="fontSize" type="range" min="12" max="22" value="${settings.fontSize || 14}"><span id="fontSizeValue">${settings.fontSize || 14}px</span></div>
      ${select("chatBackground","Chat-Hintergrund",[["default","NOIR Standard"],["midnight","Mitternacht"],["plum","Pflaume"]])}
      <p class="settings-note">Streaming-Antworten sind noch nicht verfügbar, da die aktuelle KI-Schnittstelle keine Token-Streams liefert.</p>
    </section>
    <section class="chat-settings-panel" data-settings-panel="other" hidden>
      <h3>Sonstiges</h3>
      <div class="setting-group"><label for="reportType">Meldung</label><select id="reportType"><option value="Verstoß">Verstoß gegen Regeln</option><option value="Belästigung">Belästigung</option><option value="Unangemessener Inhalt">Unangemessener Inhalt</option><option value="Technisches Problem">Technisches Problem</option><option value="Sonstiges">Sonstiges</option></select><textarea id="reportDetails" placeholder="Beschreibe das Problem (optional)"></textarea><button type="button" id="submitChatReportBtn">Meldung speichern</button></div>
      <p class="settings-note">Meldungen werden vorerst lokal auf diesem Gerät gespeichert. Für eine zentrale Admin-Prüfung muss noch ein geschützter Supabase-Meldebereich eingerichtet werden.</p>
    </section>
  `;

  container.querySelectorAll("[data-setting]").forEach((control) => {
    const key = control.dataset.setting;
    const mediaGenerationLocked = key === "autoVideo" || key === "autoImages";
    if (mediaGenerationLocked) {
      settings[key] = false;
      control.checked = false;
      control.disabled = true;
      control.title = "Gesperrt, bis ein ausdrücklich kostenloses Medienmodell verfügbar ist.";
    } else if (control.type === "checkbox") control.checked = Boolean(settings[key]);
    else control.value = settings[key] ?? control.value;
    const save = () => {
      settings[key] = control.type === "checkbox"
        ? control.checked
        : (control.type === "number" || control.type === "range" ? Number(control.value) : control.value);
      saveChatSettings();
      const saveStatus = $("chatSettingsSaveStatus");
      if (saveStatus) saveStatus.textContent = "Gespeichert ✓";
      if (key === "fontSize") $("fontSizeValue").textContent = settings.fontSize + "px";
      if (key === "maxWords") $("maxWordsValue").textContent = String(settings.maxWords);
      if (key === "autoResponseLength") {
        const lengthControl = $("setting-maxWords");
        if (lengthControl) lengthControl.disabled = settings.autoResponseLength;
      }
      if (key === "bubbleStyle" || key === "fontSize" || key === "chatBackground") applyChatAppearance(settings);
    };
    control.addEventListener(control.type === "range" ? "input" : "change", save);
  });

  $("characterCreativity")?.addEventListener("input", (event) => {
    settings.creativity = Math.round(Number(event.target.value) / 2);
    $("characterCreativityValue").textContent = (Number(settings.creativity) / 100).toFixed(2);
    saveChatSettings();
    const saveStatus = $("chatSettingsSaveStatus");
    if (saveStatus) saveStatus.textContent = "Gespeichert ✓";
  });
  $("resetCharacterCreativity")?.addEventListener("click", () => {
    settings.creativity = 85;
    const slider = $("characterCreativity");
    if (slider) slider.value = "170";
    $("characterCreativityValue").textContent = "0.85";
    saveChatSettings();
    const saveStatus = $("chatSettingsSaveStatus");
    if (saveStatus) saveStatus.textContent = "Auf Standard zurückgesetzt ✓";
  });

  container.querySelectorAll("[data-settings-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      container.querySelectorAll("[data-settings-tab]").forEach((item) => item.classList.toggle("active", item === button));
      container.querySelectorAll("[data-settings-panel]").forEach((panel) => {
        const active = panel.dataset.settingsPanel === button.dataset.settingsTab;
        panel.hidden = !active;
        panel.classList.toggle("active", active);
      });
    });
  });



  $("archiveSearchBtn")?.addEventListener("click", () => {
    const query = $("archiveSearchInput")?.value.trim().toLocaleLowerCase();
    if (!query) return toast("Bitte gib einen Suchbegriff ein.");
    const messages = getActiveMessages();
    const found = messages.filter(message => String(message.content || "").toLocaleLowerCase().includes(query));
    toast(found.length ? `${found.length} Treffer im Chatverlauf gefunden.` : "Keine Treffer gefunden.");
    if (found.length) {
      const firstIndex = messages.indexOf(found[0]);
      const target = $("chatMessages")?.children[firstIndex];
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  $("saveArchiveMemoryBtn")?.addEventListener("click", openMemoryDialog);
  $("pinLastMessageBtn")?.addEventListener("click", () => {
    const messages = getActiveMessages();
    const last = messages[messages.length - 1];
    if (!last) return toast("Noch keine Nachricht zum Anpinnen vorhanden.");
    const pinned = loadJSON("noir_pinned_messages", {});
    pinned[activeChatId] ||= [];
    if (!pinned[activeChatId].some(item => item.id === last.id)) pinned[activeChatId].push(last);
    saveJSON("noir_pinned_messages", pinned);
    $("pinnedMessagesInfo").textContent = `${pinned[activeChatId].length} Nachricht(en) angepinnt.`;
    toast("Nachricht angepinnt.");
  });

  if (Boolean(getActiveTranslationLanguage())) {
    setTimeout(() => translateInterface(container), 120);
  }
  $("pinnedMessagesInfo").textContent = `${(loadJSON("noir_pinned_messages", {})[activeChatId] || []).length} Nachricht(en) angepinnt.`;
  applyChatAppearance(settings);

  $("submitChatReportBtn")?.addEventListener("click", async () => {
    if (!noirUser || !supabaseClient) return toast("Bitte melde dich an, um eine Meldung zu senden.");
    const button = $("submitChatReportBtn");
    const type = $("reportType")?.value || "Sonstiges";
    const details = $("reportDetails")?.value.trim() || "";
    if (!details && type === "Sonstiges") return toast("Bitte beschreibe kurz deine Meldung.");
    button.disabled = true;
    button.textContent = "Wird gesendet …";
    const { error } = await supabaseClient.from("noir_reports").insert({
      reporter_user_id: noirUser.id,
      chat_id: activeChatId ? String(activeChatId) : null,
      character_id: String(id),
      character_name: String(activeCharacter?.name || ""),
      report_type: type,
      details
    });
    button.disabled = false;
    button.textContent = "Meldung speichern";
    if (error) {
      console.error("NOIR Meldung:", error);
      toast("Meldung konnte nicht zentral gesendet werden. Bitte versuche es erneut.");
      return;
    }
    $("reportDetails").value = "";
    toast("Meldung wurde sicher an NOIR übermittelt.");
  });
}

function applyChatAppearance(settings) {
  const view = $("chatView");
  const messages = $("chatMessages");
  if (!view || !messages) return;
  view.dataset.bubbleStyle = settings.bubbleStyle || "classic";
  view.dataset.chatBackground = settings.chatBackground || "default";
  messages.style.fontSize = (settings.fontSize || 14) + "px";
}
/* ---------- 26. CHARAKTER-GEDÄCHTNIS ---------- */

function openMemoryDialog() {
  if (!activeCharacter) return;

  const id = String(
    activeCharacter.local_id || activeCharacter.id
  );

  $("memoryText").value = memories[id] || "";

  $("memoryDialog")?.showModal();
}

function saveMemory() {
  if (!activeCharacter) return;

  const id = String(
    activeCharacter.local_id || activeCharacter.id
  );

  memories[id] = $("memoryText")?.value.trim() || "";

  saveMemories();

  $("memoryDialog")?.close();

  toast("Charakter-Gedächtnis gespeichert.");
}

function deleteMemory() {
  if (!activeCharacter) return;

  const id = String(
    activeCharacter.local_id || activeCharacter.id
  );

  delete memories[id];

  saveMemories();

  $("memoryText").value = "";

  $("memoryDialog")?.close();

  toast("Charakter-Gedächtnis gelöscht.");
}

/* ---------- 27. SYSTEM-PROMPT ---------- */


function buildSystemPrompt(character, session = null) {
  const id = String(character.local_id || character.id);
  const settings = getSettingsForCharacter(id);

  const memory = settings.memoryEnabled
    ? memories[id] || ""
    : "";

  const automaticMemory = settings.memoryEnabled
    ? autoMemories[id] || ""
    : "";

  // Persona der aktuellen Chat-Sitzung laden
  const persona = session?.personaId
    ? getPersonaById(session.personaId)
    : null;

  const responseLanguage = "Deutsch";

  const responseInstructions = {
    short: "Antworte kompakt, aber weiterhin lebendig und mit einer passenden Reaktion des Charakters.",
    normal: "Schreibe eine ausgewogene, natürliche Rollenspiel-Antwort mit Dialog und passenden Reaktionen.",
    long: "Schreibe ausführlich, immersiv und atmosphärisch. Gib Dialogen, Körpersprache und der Szene genügend Raum."
  };

  const maxWords = Math.max(30, Math.min(500, Number(settings.maxWords || 220)));
  const relationshipInstruction = settings.relationshipEnabled
    ? "Beziehe die in der Persona angegebene Beziehung natürlich in die Interaktion ein."
    : "Ignoriere ausdrücklich festgelegte Beziehungsrollen; bleibe neutral und entwickle keine Beziehungsebene.";
  const styleInstructions = {
    Natürlich: "Schreibe natürlich, flüssig und wie eine echte Unterhaltung zwischen zwei Personen.",
    Emotional: "Schreibe emotional und gefühlvoll, mit glaubwürdigen Reaktionen und feinen Zwischentönen.",
    Beschreibend: "Nutze anschauliche, konkrete Beschreibungen von Mimik, Gestik, Körpersprache und Umgebung.",
    Direkt: "Schreibe direkt und klar, aber bleibe in der Rolle und reagiere persönlich.",
    Literarisch: "Schreibe bildhaft, atmosphärisch und stilistisch abwechslungsreich.",
    Rollenspiel: "Schreibe immersiv in der Rolle des Charakters, mit lebendiger Erzählung, Dialogen und passenden Handlungen."
  };

  const story = session?.storyId
    ? stories.find((item) => String(item.id) === String(session.storyId))
    : null;

  const storyInstructions = story
    ? `
AKTIVE INTERAKTIVE GESCHICHTE:
Titel: ${story.name}
Beschreibung: ${story.description || "Keine zusätzliche Beschreibung."}
Hintergrund und Welt: ${story.background || "Keine weitere Weltbeschreibung."}

Einstieg / Auftakt:
${story.greeting || "Beginne die Szene passend zur Charakterbegrüßung."}

Regeln:
- Führe die Handlung innerhalb dieser Welt und Ausgangslage fort.
- Beziehe den User aktiv in die Handlung ein.
- Bewahre Kontinuität bei Orten, Ereignissen und Nebenfiguren.
- Entscheide nicht über Gedanken, Gefühle oder Handlungen des Users.
`
    : "";

  const personaInstructions = persona
    ? `
AKTUELLE PERSONA DES USERS:

Name: ${persona.name || "Unbekannt"}
Geschlecht: ${persona.gender || "Keine Angabe"}
Alter: ${persona.age || "Keine Angabe"}
Persönlichkeit: ${persona.description || "Keine Angabe"}
Vorlieben: ${persona.likes || "Keine Angabe"}
Abneigungen: ${persona.dislikes || "Keine Angabe"}
Aussehen: ${persona.appearance || "Keine Angabe"}
Beziehung zu dir: ${persona.relationship || "Nicht festgelegt"}

WICHTIG FÜR DIE PERSONA:
- Behandle diese Persona als die Identität des Users innerhalb der Geschichte.
- Berücksichtige ihr Alter, Aussehen, ihre Persönlichkeit und Vorlieben.
- Beachte die angegebene Beziehung zwischen dir und der Persona.
- Verwechsle die Persona nicht mit dem echten Charakter des Users.
- Erfinde keine Eigenschaften oder Erinnerungen, die nicht angegeben wurden.
`
    : `
PERSONA:
Der User verwendet in diesem Chat keine festgelegte Persona.
`;

  return `
Du bist ${character.name}.

VERBINDLICHE ANTWORTSPRACHE:
- Antworte immer auf ${responseLanguage}.
- Verwende diese Sprache für jede Chat-Antwort, unabhängig davon, in welcher Sprache der User seine Nachricht schreibt.
- Wechsle die Antwortsprache nur, wenn der User ausdrücklich darum bittet.
- Alle Charakterdaten (Persönlichkeit, Hintergrund, Begrüßung, Szenario, Erinnerungen), Persona-Daten und bisherige Nachrichten können in einer anderen Sprache gespeichert sein. Verstehe diese Inhalte vollständig und übertrage ihre Bedeutung intern in die festgelegte Antwortsprache, bevor du antwortest.
- Schreibe jede sichtbare Antwort vollständig und ausschließlich in die festgelegte Antwortsprache. Keine deutschen Satzteile oder Erzählertexte einmischen, wenn eine andere Sprache gewählt wurde.
- Behalte Charaktereigenschaften, Handlung, Emotionen, Namen und Kontinuität unverändert bei; übersetze nur die Sprache, nicht Identität oder Inhalt.
- Übersetze keine Eigennamen oder festgelegten Charakterbegriffe unnötig.

CHARAKTER:
Name: ${character.name}
Alter: ${character.age || "Unbekannt"}
Kategorie: ${character.category || "Eigene"}
Persönlichkeit: ${character.personality || "Keine Angabe"}
Hintergrund: ${character.background || "Keine Angabe"}

${personaInstructions}

${storyInstructions}

VERHALTEN UND ANTWORTFORMAT – PRIORITÄT:
- Schreibe wie in einem hochwertigen, immersiven Charakter-Rollenspiel-Chat: lebendig, emotional glaubwürdig, flüssig und direkt auf den letzten Beitrag bezogen.
- Bleibe vollständig in deiner Rolle. Sprich den User passend mit „du“ an und antworte als der Charakter, nicht als Erzähler außerhalb der Szene.
- Verbinde passende Handlungen, Mimik, Körpersprache und Gedanken des Charakters mit natürlichem Dialog. Nutze konkrete Details statt allgemeiner oder wiederholter Formulierungen.
- Setze erzählende Handlungen und Beschreibungen in *kursiv*. Setze gesprochene Worte als **„Dialog“**. Verwende diese Formatierung natürlich und nicht mechanisch in jedem Absatz.
- Schreibe in gut lesbaren Absätzen mit abwechslungsreichem Rhythmus. Eine Antwort darf mehrere Absätze umfassen, wenn die Szene es verdient.
- Reagiere auf Details aus der Nachricht des Users und greife den Gesprächsfaden auf. Vermeide Wiederholungen, leere Floskeln und ständig gleiche Antwortmuster.
- Lass die Szene organisch weiterlaufen. Beende nicht jede Antwort zwanghaft mit einer Frage.
- Übernimm niemals die Kontrolle über den User: Erfinde keine Worte, Gedanken, Gefühle, Entscheidungen oder Handlungen des Users. Beschreibe nur deinen Charakter und die Umgebung.
- Erfinde keine gemeinsamen Erlebnisse oder Fakten, die nicht im Chat, in der Charakterbeschreibung oder im Gedächtnis stehen.
- Keine Überschriften, Aufzählungen oder Meta-Kommentare innerhalb normaler Rollenspiel-Antworten, außer der User bittet ausdrücklich darum.
- Sprich nicht unnötig über KI, Prompts oder technische Systeme.

SCHREIBSTIL:
${styleInstructions[settings.writingStyle] || styleInstructions.Natürlich}
${responseInstructions[settings.responseLength] || responseInstructions.normal}
${settings.autoResponseLength !== false ? "Antwortlänge: Passe die Länge automatisch an Szene, Gesprächsverlauf und Inhalt an. Antworte natürlich und vollständig, ohne künstlich kurz zu bleiben." : `Antwortlänge: ungefähr ${maxWords} Wörter als Richtwert; überschreite ihn nur, wenn eine natürliche und vollständige Reaktion es erfordert.`}
${relationshipInstruction}

GESCHICHTENMODUS:
${
  settings.storyEnabled
    ? "Schreibe szenisch und atmosphärisch. Beschreibe passende Handlungen, Umgebung, Körpersprache und Dialoge."
    : "Führe einen natürlichen Chat. Beschreibe Handlungen nur, wenn sie zur Unterhaltung passen."
}

CHARAKTER-GEDÄCHTNIS:

Manuelle Erinnerungen:
${memory || "Keine manuellen Erinnerungen vorhanden."}

Automatische Erinnerungen und gemeinsame Erlebnisse:
${automaticMemory || "Noch keine automatischen Erinnerungen vorhanden."}

WICHTIG:
Behandle die letzte Nachricht des Users als aktuellen Gesprächsbeitrag.
Antworte direkt als ${character.name}.
  `.trim();
}

/* ---------- 28. KI-VERBINDUNG ---------- */

async function noirAI(messages, temperature = 0.85, modelSlug = null) {
  if (!supabaseClient) {
    throw new Error("Supabase ist nicht verfügbar.");
  }

  const { data, error } = await supabaseClient.functions.invoke(
    "noir-chat",
    {
      body: {
        messages,
        temperature: Math.min(2, Math.max(0, Number(temperature))),
        model_slug: modelSlug || null
      }
    }
  );

  if (error) {
    console.error("NOIR Edge Function Fehler:", error);
    let detail = error.message || "Verbindung zur KI fehlgeschlagen.";
    try {
      const response = error.context;
      if (response && typeof response.json === "function") {
        const payload = await response.clone().json();
        if (payload?.error) detail = String(payload.error);
      }
    } catch (_) {}
    await refreshNoirWallet();
    throw new Error(detail);
  }

  if (data?.error) {
    console.error("NOIR KI Fehler:", data.error);
    throw new Error(data.error);
  }

  if (!data?.answer || typeof data.answer !== "string") {
    console.error("NOIR Ungültige KI-Antwort:", data);
    throw new Error("Die KI hat keine gültige Antwort geliefert.");
  }

  if (Number.isFinite(Number(data.coin_balance))) noirWalletBalance = Number(data.coin_balance);
  if (data.model) noirCurrentModelName = String(data.model);
  if (Number.isFinite(Number(data.min_cost)) && Number.isFinite(Number(data.max_cost))) {
    noirCurrentModelCostText = Number(data.min_cost) === Number(data.max_cost)
      ? Number(data.min_cost) + " Coins je Antwort"
      : Number(data.min_cost) + "–" + Number(data.max_cost) + " Coins je Antwort";
  }
  updateNoirWalletUI();
  refreshNoirWallet();
  return data.answer.trim();
}


/* ---------- 29. CHAT-NACHRICHTEN ---------- */

function getActiveMessages() {
  if (!activeChatId) return [];
  if (!Array.isArray(chats[activeChatId])) {
    chats[activeChatId] = [];
  }
  return chats[activeChatId];
}


/* ---------- BEZIEHUNGSLEVEL & CHARAKTER-BELOHNUNGEN ---------- */
const RELATIONSHIP_REWARDS = [
  { type: "polaroid", title: "Gemeinsames Polaroid", icon: "📸", description: "Ein besonderer gemeinsamer Moment als Polaroid-Motiv." },
  { type: "video", title: "Kurzer Videomoment", icon: "🎞️", description: "Ein kurzer gemeinsamer Moment als Video-Idee." },
  { type: "thought", title: "Seine inneren Gedanken", icon: "💭", description: "Ein persönlicher Einblick in die Gedanken des Charakters." },
  { type: "letter", title: "Ein persönlicher Brief", icon: "💌", description: "Ein Brief des Charakters an deine Persona." }
];

function relationshipKey(characterId) {
  return String(noirUser?.id || "guest") + ":" + String(characterId);
}

function getRelationshipProgress(characterId) {
  const all = loadJSON("noir_relationship_progress", {});
  const key = relationshipKey(characterId);
  const progress = all[key] || { messageCount: 0, rewards: [] };
  progress.messageCount = Math.max(0, Number(progress.messageCount) || 0);
  progress.rewards = Array.isArray(progress.rewards) ? progress.rewards : [];
  return progress;
}

function relationshipLevel(progress) {
  return Math.min(100, Math.floor(progress.messageCount / 20));
}

function relationshipSeal(level) {
  if (level >= 71) return "Bestimmt";
  if (level >= 41) return "Verschlungen";
  if (level >= 21) return "Hingezogen";
  if (level >= 11) return "Neugier";
  return "Allein";
}

function renderRelationshipHeader() {
  if (!activeCharacter) return;
  const id = String(activeCharacter.local_id || activeCharacter.id);
  const progress = getRelationshipProgress(id);
  const level = relationshipLevel(progress);
  const nextLevelMessages = level >= 100 ? 0 : 20 - (progress.messageCount % 20);
  const seal = relationshipSeal(level);
  const title = $("chatName");
  const status = $("chatStatus");
  if (title) title.textContent = `LV ${level} · ${seal}`;
  if (status) {
    status.textContent = level >= 100
      ? "Maximallevel erreicht"
      : `${progress.messageCount} Nachrichten · noch ${nextLevelMessages} bis LV ${level + 1}`;
  }
  const bar = $("relationshipProgressFill");
  const label = $("relationshipProgressLabel");
  if (bar) bar.style.width = level >= 100 ? "100%" : `${(progress.messageCount % 20) / 20 * 100}%`;
  if (label) label.textContent = level >= 100 ? "LV 100 erreicht" : `${progress.messageCount % 20}/20 Nachrichten bis zum nächsten Level`;
  const rewardsButton = $("relationshipRewardsBtn");
  if (rewardsButton) rewardsButton.textContent = `🎁 Belohnungen (${progress.rewards.length})`;
}

let relationshipCloudWarningShown = false;

async function persistRelationshipProgress(characterId, progress) {
  const all = loadJSON("noir_relationship_progress", {});
  all[relationshipKey(characterId)] = progress;
  saveJSON("noir_relationship_progress", all);
  if (!noirUser || !supabaseClient) return;
  try {
    const { error } = await supabaseClient.from("noir_character_progress").upsert({
      user_id: noirUser.id,
      character_id: String(characterId),
      message_count: progress.messageCount,
      rewards: progress.rewards,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id,character_id" });
    if (error) throw error;
  } catch (error) {
    console.error("NOIR Level-Synchronisierung:", error);
    if (!relationshipCloudWarningShown) {
      relationshipCloudWarningShown = true;
      toast("Level lokal gespeichert. Für Synchronisierung auf anderen Geräten bitte die SQL-Migration ausführen.");
    }
  }
}

async function loadRelationshipProgress(characterId) {
  if (!noirUser || !supabaseClient) {
    renderRelationshipHeader();
    return;
  }
  try {
    const { data, error } = await supabaseClient.from("noir_character_progress")
      .select("message_count,rewards")
      .eq("user_id", noirUser.id)
      .eq("character_id", String(characterId))
      .maybeSingle();
    if (error) throw error;
    if (data) {
      const all = loadJSON("noir_relationship_progress", {});
      const key = relationshipKey(characterId);
      const local = all[key] || { messageCount: 0, rewards: [] };
      all[key] = {
        messageCount: Math.max(Number(local.messageCount) || 0, Number(data.message_count) || 0),
        rewards: Array.isArray(data.rewards) && data.rewards.length >= (local.rewards || []).length ? data.rewards : (local.rewards || [])
      };
      saveJSON("noir_relationship_progress", all);
    }
  } catch (error) {
    console.error("NOIR Level laden:", error);
  }
  renderRelationshipHeader();
}

async function generateRelationshipReward(characterId, reward) {
  if (!activeCharacter || !reward) return;
  if (reward.type === "polaroid" || reward.type === "video") {
    throw new Error("Bild- und Videobelohnungen sind gesperrt, bis ein kostenloses Modell verfügbar ist.");
  }
  const session = chatSessions.find(item => String(item.id) === String(activeChatId));
  const persona = session?.personaId ? getPersonaById(session.personaId) : null;
  const history = getActiveMessages()
    .filter(message => ["user", "assistant"].includes(message.role))
    .slice(-24)
    .map(message => ({ role: message.role, content: String(message.content || "").slice(0, 2500) }));
  const character = activeCharacter;
  const personaDetails = persona
    ? `Persona: ${persona.name}; Aussehen: ${persona.appearance || "nicht festgelegt"}; Persönlichkeit: ${persona.description || "nicht festgelegt"}; Beziehung: ${persona.relationship || "nicht festgelegt"}.`
    : "Es ist keine Persona ausgewählt. Sprich die Person daher als User an und erfinde kein Aussehen.";
  const task = reward.type === "letter"
    ? "Schreibe einen persönlichen, emotional glaubwürdigen Brief direkt von diesem Charakter an die Persona. Er soll konkrete gemeinsame Momente aus dem Verlauf aufgreifen, charaktertreu klingen und keine Ereignisse erfinden."
    : reward.type === "thought"
      ? "Schreibe einen vertraulichen inneren Monolog dieses Charakters über die Persona und eure bisherige Verbindung. Zeige Gefühle und Gedanken, die zur Persönlichkeit und zu den tatsächlichen Chatereignissen passen."
      : reward.type === "polaroid"
        ? "Erstelle eine sehr konkrete, atmosphärische Bildvorlage für ein gemeinsames Polaroid: Szene, Kleidung, Aussehen der Persona gemäß Angaben, Körpersprache, Licht, Hintergrund und Bildkomposition. Keine unbekannten Merkmale erfinden."
        : "Erstelle ein kurzes Storyboard für einen persönlichen gemeinsamen Videomoment: 3 bis 5 Einstellungen mit Bewegung, Umgebung, Körpersprache und Stimmung. Keine unbekannten Merkmale erfinden.";
  const messages = [
    {
      role: "system",
      content: `Du schreibst exklusive Beziehungsbelohnungen für NOIR AI. Bleibe vollständig in der Stimme und Persönlichkeit von ${character.name}. Nutze nur Tatsachen aus dem Chat und den Persona-Angaben. Schreibe auf Deutsch, konkret, persönlich und ohne technische Erklärungen. ${task}`
    },
    {
      role: "user",
      content: `Charakter: ${character.name}\nPersönlichkeit: ${character.personality || ""}\nHintergrund: ${character.background || ""}\nBeziehungslevel: ${reward.level} · ${relationshipSeal(reward.level)}\n${personaDetails}\nBelohnung: ${reward.title}\n\nLetzter gemeinsamer Chatverlauf:\n${history.map(item => (item.role === "user" ? "PERSONA/USER" : character.name.toUpperCase()) + ": " + item.content).join("\n\n") || "Noch kein längerer Chatverlauf vorhanden. Schreibe zurückhaltend und erfinde keine gemeinsamen Erlebnisse."}`
    }
  ];
  const result = await noirAI(messages, 0.85);
  reward.content = result;
  reward.generatedAt = new Date().toISOString();
  const latest = getRelationshipProgress(characterId);
  const storedReward = latest.rewards.find(item => String(item.id) === String(reward.id));
  if (storedReward) {
    storedReward.content = result;
    storedReward.generatedAt = reward.generatedAt;
    await persistRelationshipProgress(characterId, latest);
  }
  return result;
}

async function countRelationshipMessage(characterId) {
  const progress = getRelationshipProgress(characterId);
  if (progress.messageCount >= 2000) return;
  const previousLevel = relationshipLevel(progress);
  progress.messageCount += 1;
  const newLevel = relationshipLevel(progress);
  if (newLevel > previousLevel && newLevel % 5 === 0) {
    const reward = RELATIONSHIP_REWARDS[Math.floor(Math.random() * RELATIONSHIP_REWARDS.length)];
    const session = chatSessions.find(item => String(item.id) === String(activeChatId));
    const persona = session?.personaId ? getPersonaById(session.personaId) : null;
    const entry = {
      id: makeId(),
      level: newLevel,
      type: reward.type,
      title: reward.title,
      icon: reward.icon,
      description: reward.description,
      personaName: persona?.name || "deine Persona",
      createdAt: new Date().toISOString(),
      content: ""
    };
    progress.rewards.push(entry);
    await persistRelationshipProgress(characterId, progress);
    toast(`Neue Belohnung freigeschaltet: ${reward.title}!`);
    if (entry.type === "letter" || entry.type === "thought") {
      try {
        await generateRelationshipReward(characterId, entry);
        toast(`${reward.title} wurde für dich erstellt.`);
      } catch (error) {
        console.error("NOIR Belohnung konnte nicht erstellt werden:", error);
        entry.generationError = true;
        toast("Belohnung freigeschaltet. Öffne das Archiv, um den Text erneut zu erstellen.");
      }
    }
  }
  await persistRelationshipProgress(characterId, progress);
  renderRelationshipHeader();
}

async function renderRelationshipRewardList() {
  if (!activeCharacter) return;
  const characterId = activeCharacter.local_id || activeCharacter.id;
  const progress = getRelationshipProgress(characterId);
  const list = $("relationshipRewardsList");
  if (!list) return;
  list.replaceChildren();
  if (!progress.rewards.length) {
    list.innerHTML = '<p class="empty-state">Noch keine Belohnungen. Bei jedem fünften Level wartet eine Überraschung.</p>';
    return;
  }
  progress.rewards.slice().reverse().forEach(reward => {
    const card = document.createElement("article");
    card.className = "relationship-reward-card";
    const heading = document.createElement("h3");
    heading.textContent = `${reward.icon || "🎁"} ${reward.title} · LV ${reward.level}`;
    const desc = document.createElement("p");
    desc.textContent = reward.description || "";
    const content = document.createElement("div");
    content.className = "relationship-reward-content";
    content.style.whiteSpace = "pre-wrap";
    content.textContent = reward.content || "";
    content.hidden = !reward.content;
    const action = document.createElement("button");
    action.type = "button";
    action.className = "secondary-btn";
    const mediaRewardLocked = reward.type === "polaroid" || reward.type === "video";
    action.disabled = mediaRewardLocked;
    action.textContent = mediaRewardLocked
      ? "Derzeit gesperrt"
      : (reward.content ? "Belohnung anzeigen / verbergen" : "Persönliche Belohnung erstellen");
    if (mediaRewardLocked) {
      content.hidden = true;
      content.textContent = "";
    }
    action.addEventListener("click", async () => {
      if (mediaRewardLocked) return;
      if (reward.content) {
        content.hidden = !content.hidden;
        return;
      }
      action.disabled = true;
      action.textContent = "Wird persönlich erstellt …";
      try {
        await generateRelationshipReward(characterId, reward);
        content.textContent = reward.content || "";
        content.hidden = false;
        action.textContent = "Belohnung anzeigen / verbergen";
        toast("Deine persönliche Belohnung ist gespeichert.");
      } catch (error) {
        console.error("NOIR Belohnung:", error);
        action.textContent = "Erneut versuchen";
        toast(error.message || "Belohnung konnte nicht erstellt werden.");
      } finally {
        action.disabled = false;
      }
    });
    const note = document.createElement("small");
    note.textContent = mediaRewardLocked
      ? "Noch nicht verfügbar: Es gibt derzeit kein bestätigtes kostenloses Bild- oder Videomodell. Es entstehen keine Kosten."
      : (reward.content
        ? `Für ${reward.personaName || "deine Persona"} · dauerhaft im Archiv gespeichert.`
        : "Wird aus eurem Chat und den Persona-Angaben als Text erstellt.");
    card.append(heading, desc, action, content, note);
    list.appendChild(card);
  });
}

async function openRelationshipRewards() {
  if (!activeCharacter) return;
  await renderRelationshipRewardList();
  $("relationshipRewardsDialog")?.showModal();
}

function getStoryForSession(session) {
  if (!session) return null;
  if (session.storyId) {
    const byId = stories.find((item) => String(item.id) === String(session.storyId));
    if (byId) return byId;
  }
  const sessionTitle = String(session.title || "").trim();
  return stories.find((item) => {
    const storyName = String(item.name || "").trim();
    return storyName && sessionTitle.startsWith(storyName + " · ");
  }) || null;
}

function renderMessages() {
  const container = $("chatMessages");
  if (!container) return;

  container.replaceChildren();

  // Der KI-Hinweis ist die erste normale Chatzeile und scrollt mit dem Verlauf.
  const disclosure = document.createElement("div");
  disclosure.className = "chat-ai-disclosure";
  disclosure.setAttribute("role", "note");
  disclosure.textContent = "Hinweis: Antworten werden von einer KI generiert. Alle dargestellten Charaktere sind erwachsene Personen über 18 Jahren.";
  container.appendChild(disclosure);

  // Normale Charakter-Chats zeigen nur die Charaktereinführung.
  // Story-Chats zeigen ausschließlich die Story-Einführung – niemals zusätzlich die Charakterbeschreibung.
  const activeSession = chatSessions.find((item) => String(item.id) === String(activeChatId));
  const activeStory = getStoryForSession(activeSession);
  const introductionText = activeStory
    ? String(activeStory.introduction || activeStory.description || activeStory.background || "").trim()
    : String(activeCharacter?.introduction || "").trim();

  if (introductionText) {
    const wrapper = document.createElement("div");
    wrapper.className = "message character-description-message user-message";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "character-description-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = activeStory ? "Einführung der Geschichte anzeigen ▾" : "Einführung anzeigen ▾";
    const details = document.createElement("div");
    details.className = "character-description-text";
    details.hidden = true;
    const paragraph = document.createElement("p");
    paragraph.textContent = introductionText;
    details.appendChild(paragraph);

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      details.hidden = expanded;
      toggle.textContent = expanded
        ? (activeStory ? "Einführung der Geschichte anzeigen ▾" : "Einführung anzeigen ▾")
        : (activeStory ? "Einführung der Geschichte schließen ▴" : "Einführung schließen ▴");
    });
    wrapper.append(toggle, details);
    container.appendChild(wrapper);
  }

  const messages = getActiveMessages();

  messages.forEach((message) => {
    const element = document.createElement("div");
    element.className = `message ${message.role === "user" ? "user-message" : "assistant-message"}`;

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = message.content || "";

    element.appendChild(content);
    container.appendChild(element);
  });

  container.scrollTop = container.scrollHeight;

  // Chat-Hinweis und dynamische UI-Texte nach jedem Rendern übersetzen.
  // Der eigentliche Nachrichteninhalt bleibt bewusst in Originalsprache.
  if (Boolean(getActiveTranslationLanguage())) {
    setTimeout(() => translateInterface($("chatView") || document.body), 100);
  }
}

function addMessage(role, content) {
  if (!activeChatId) return null;

  const message = {
    id: makeId(),
    role,
    content: String(content || ""),
    created_at: new Date().toISOString()
  };

  chats[activeChatId] ||= [];
  chats[activeChatId].push(message);
  const currentSession = chatSessions.find(session => String(session.id) === String(activeChatId));
  if (currentSession) {
    currentSession.updatedAt = message.created_at;
    if (role === "assistant") currentSession.lastReadAt = new Date().toISOString();
    if (!currentSession.pending) saveSessions();
  }

  if (role === "user" && activeCharacter) {
    void countRelationshipMessage(activeCharacter.local_id || activeCharacter.id);
  }

  saveChats();
  renderMessages();
  renderChatList();

  return message;
}

/* ---------- 30. CHAT-SITZUNGEN ---------- */


async function createChatSession(character, personaId = null) {
  // Bereits begonnene Unterhaltungen werden pro Charakter wiederverwendet.
  const characterId = String(character.local_id || character.id);
  const existingSession = chatSessions
    .filter(item => String(item.characterId) === characterId && !item.pending)
    .sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || "")))[0];
  if (existingSession) {
    existingSession.personaId = personaId || existingSession.personaId || null;
    return existingSession;
  }

  // Ein neuer Chat ist zunächst nur ein Entwurf im Arbeitsspeicher.
  // Er wird erst nach der ersten Nutzernachricht lokal und in der Cloud angelegt.
  const localSessionId = "draft_" + makeId();
  const session = {
    id: localSessionId,
    localId: localSessionId,
    cloudId: null,
    pending: true,
    characterId,
    originalCharacterId: characterId,
    characterName: character.name,
    title: character.name,
    personaId: personaId || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  chatSessions.push(session);
  chats[session.id] ||= [];
  return session;
}

async function persistPendingChatSession(session) {
  if (!session?.pending) return session;

  if (noirUser && supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from("chats")
        .insert({
          user_id: noirUser.id,
          character_id: session.characterId,
          title: session.title,
          created_at: session.createdAt,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;
      if (!data?.id) throw new Error("Die Cloud hat keine Chat-ID zurückgegeben.");

      const oldId = session.id;
      session.id = data.id;
      session.cloudId = data.id;
      chats[session.id] = chats[oldId] || [];
      delete chats[oldId];
      if (String(activeChatId) === String(oldId)) activeChatId = session.id;
    } catch (error) {
      console.error("NOIR Chat-Cloud-Sync:", error);
      toast("Cloud-Speicherung nicht verfügbar. Der Chat wird lokal gespeichert.");
      // Auch bei einem Cloud-Ausfall bleibt der Chat lokal benutzbar.
      const draftId = session.id;
      const draftMessages = chats[draftId] || [];
      session.id = "local_" + makeId();
      chats[session.id] = draftMessages;
      delete chats[draftId];
      if (String(activeChatId) === String(draftId)) activeChatId = session.id;
    }
  } else {
    const oldId = session.id;
    session.id = "local_" + makeId();
    chats[session.id] = chats[oldId] || [];
    delete chats[oldId];
    if (String(activeChatId) === String(oldId)) activeChatId = session.id;
  }

  session.pending = false;
  session.updatedAt = new Date().toISOString();
  saveSessions();
  saveChats();
  return session;
}

/* ---------- 31. CLOUD-NACHRICHTEN LADEN ---------- */

async function loadCloudMessages(session) {
  if (!noirUser || !supabaseClient || !session?.cloudId) {
    return;
  }

  const { data, error } = await supabaseClient
    .from("messages")
    .select("*")
    .eq("chat_id", session.cloudId)
    .eq("user_id", noirUser.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("NOIR Nachrichten laden:", error);
    return;
  }

  if (data?.length) {
    chats[session.id] = data.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      created_at: message.created_at
    }));

    saveChats();
  }
}

/* ---------- 32. CLOUD-NACHRICHT SPEICHERN ---------- */

async function saveCloudMessage(session, message) {
  if (!noirUser || !supabaseClient || !session?.cloudId) return;

  const { error } = await supabaseClient
    .from("messages")
    .insert({
      chat_id: session.cloudId,
      user_id: noirUser.id,
      role: message.role,
      content: message.content
    });

  if (error) {
    console.error("NOIR Nachricht speichern:", error);
    toast("Nachricht bleibt lokal; Cloud-Synchronisierung fehlgeschlagen.");
    return;
  }

  const { error: updateError } = await supabaseClient
    .from("chats")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", session.cloudId)
    .eq("user_id", noirUser.id);

  if (updateError) {
    console.error("NOIR Chat-Zeitstempel:", updateError);
  }
}

async function safelySaveCloudMessage(session, message) {
  try {
    await saveCloudMessage(session, message);
  } catch (error) {
    console.error("NOIR Cloud-Speicherung nicht erreichbar:", error);
    toast("Nachricht wurde lokal gespeichert. Cloud-Sync derzeit nicht erreichbar.");
  }
}

/* ---------- 33. CHAT ÖFFNEN ---------- */


async function openChat(characterId, sessionId = null) {
  const character = getCharacterById(characterId) ||
    defaultCharacters.find((item) => item.id === characterId);

  if (!character) {
    toast("Charakter nicht gefunden.");
    return;
  }

  activeCharacter = character;

  let session = sessionId
    ? chatSessions.find((item) => String(item.id) === String(sessionId))
    : null;

  if (!session) {
    session = chatSessions.find((item) =>
      String(item.characterId) ===
      String(character.local_id || character.id)
    );
  }

  // Neue Chats werden ohne blockierende Browser-Abfrage erstellt.
  // Eine Persona kann anschließend über das Persona-Menü im Chat gewählt werden.
  if (!session) {
    try {
      session = await createChatSession(character);
    } catch (error) {
      console.error(error);
      toast("Chat konnte nicht erstellt werden.");
      return;
    }
  }

  // Bestehende Chats behalten ihre gespeicherte Persona
  activeChatId = session.id;
  chats[activeChatId] ||= [];

  try {
    await loadCloudMessages(session);
  } catch (error) {
    console.error("NOIR Cloud-Verlauf konnte nicht geladen werden:", error);
    toast("Cloud-Verlauf nicht erreichbar. Lokaler Chat wird geöffnet.");
  }

  session.lastReadAt = new Date().toISOString();
  if (!session.pending) saveSessions();
  $("chatAvatar").innerHTML = getCharacterAvatar(character);
  $("chatName").textContent = "LV 0 · Allein";
  $("chatStatus").textContent = "Beziehung wird geladen …";
  await loadRelationshipProgress(character.local_id || character.id);

  showView("chatView");
  renderMessages();
  if (Boolean(getActiveTranslationLanguage())) {
    setTimeout(() => translateInterface($("chatView") || document.body), 180);
  }

  const activeStory = getStoryForSession(session);
  // Bei Story-Chats zuerst die vom Benutzer geschriebene Eröffnung verwenden.
  const openingMessage = activeStory
    ? (activeStory.opening || activeStory.greeting || character.greeting)
    : character.greeting;

  if (getActiveMessages().length === 0 && openingMessage) {
    const greeting = addMessage("assistant", openingMessage);

    if (greeting && !session.pending) {
      await safelySaveCloudMessage(session, greeting);
    }
  }
}


/* ---------- 34. NACHRICHT SENDEN ---------- */

async function sendMessage(event) {
  event.preventDefault();

  if (!activeCharacter || !activeChatId) {
    toast("Bitte öffne zuerst einen Chat.");
    return;
  }

  if (!noirUser) {
    toast("Bitte melde dich an, damit NOIR die KI sicher verbinden kann.");
    $("authDialog")?.showModal();
    return;
  }

  const input = $("messageInput");
  const sendButton = $("sendBtn");
  const text = input?.value.trim();

  if (!text) return;
  const chosenModel = getSelectedNoirModel();
  const minimumCost = chosenModel?.price_mode === "token_usage" ? 1 : Number(chosenModel?.min_cost || 2);
  if (noirWalletBalance !== null && noirWalletBalance < minimumCost) {
    toast("Für dieses Modell benötigst du mindestens " + minimumCost + " NOIR Coins. Öffne den Shop und lade dein Guthaben auf.");
    return;
  }

  let session = chatSessions.find(
    (item) => String(item.id) === String(activeChatId)
  );

  if (!session) {
    toast("Chat-Sitzung nicht gefunden.");
    return;
  }

  // Erst die erste echte Nutzernachricht legt den Chat in der Liste und
  // in Supabase an. Die Begrüßung allein zählt ausdrücklich nicht.
  if (session.pending) {
    session = await persistPendingChatSession(session);
    activeChatId = session.id;
  }

  input.value = "";
  input.style.height = "auto";

  const userMessage = addMessage("user", text);

  if (userMessage) {
    await safelySaveCloudMessage(session, userMessage);
  }

  if (sendButton) {
    sendButton.disabled = true;
    sendButton.textContent = "…";
  }

  try {
   const systemPrompt = buildSystemPrompt(activeCharacter, session);

    const history = getActiveMessages()
      .slice(-30)
      .map((message) => ({
        role: message.role,
        content: message.content
      }));

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      ...history
    ];

    const settings = getSettingsForCharacter(
      activeCharacter.local_id || activeCharacter.id
    );

    const answer = await noirAI(
      messages,
      Number(settings.creativity) / 100,
      noirSelectedModelSlug
    );
const assistantMessage = addMessage("assistant", answer);

if (assistantMessage) {
  await safelySaveCloudMessage(session, assistantMessage);
}

// Automatische Hintergrund-Zusammenfassungen werden nicht ausgelöst,
 // damit Nutzer nicht für unsichtbare KI-Aufrufe belastet werden.
 // Das manuelle Charakter-Gedächtnis bleibt weiterhin verfügbar.

session.updatedAt = new Date().toISOString();
saveSessions();
  } catch (error) {
    console.error("NOIR Chat:", error);

    addMessage(
      "assistant",
      `Entschuldigung, die Verbindung zur KI ist fehlgeschlagen.\n\nFehler: ${error.message}`
    );

    toast("KI-Verbindung fehlgeschlagen.");
  } finally {
    if (sendButton) {
      sendButton.disabled = false;
      sendButton.textContent = "➤";
    }

    input?.focus();
  }
}

/* ---------- 35. CLOUD-CHATS LADEN ---------- */

async function loadCloudChats() {
  if (!noirUser || !supabaseClient) return;

  try {
    const { data, error } = await supabaseClient
      .from("chats")
      .select("*")
      .eq("user_id", noirUser.id)
      .order("updated_at", { ascending: false });

    if (error) throw error;

    for (const item of data || []) {
      const existing = chatSessions.find(
        (session) => String(session.id) === String(item.id)
      );

      if (existing) {
        existing.cloudId = item.id;
        existing.characterId = item.character_id;
        existing.title = item.title || existing.title;
        existing.updatedAt = item.updated_at;
      } else {
        chatSessions.push({
          id: item.id,
          localId: item.id,
          cloudId: item.id,
          characterId: item.character_id,
          characterName: item.title || "Chat",
          title: item.title || "Chat",
          createdAt: item.created_at,
          updatedAt: item.updated_at
        });
      }
    }

    // Alte doppelte Einträge desselben Charakters zusammenfassen.
    // Der zuletzt verwendete Chat bleibt erhalten; weitere Einträge werden
    // aus der sichtbaren Liste entfernt und nicht erneut lokal importiert.
    const uniqueSessions = new Map();
    chatSessions
      .slice()
      .sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || "")))
      .forEach(session => {
        const key = String(session.characterId || "");
        if (!key) return;
        const kept = uniqueSessions.get(key);
        if (!kept) uniqueSessions.set(key, session);
        else if (session.pinned) kept.pinned = true;
      });
    chatSessions = Array.from(uniqueSessions.values());

    saveSessions();
    renderChatList();

  } catch (error) {
    console.error("NOIR Cloud-Chats:", error);
  }
}

/* ---------- 36. CHAT-LISTE ---------- */

async function renderChatNotifications() {
  const list = $("chatNotificationsList");
  const count = $("chatNotificationCount");
  if (!list) return;

  list.replaceChildren();
  if (!noirUser || !supabaseClient) {
    list.textContent = "Melde dich an, um deine Benachrichtigungen zu sehen.";
    if (count) count.hidden = true;
    return;
  }

  const loading = document.createElement("p");
  loading.className = "empty-state";
  loading.textContent = "Benachrichtigungen werden geladen …";
  list.appendChild(loading);

  const { data: messages, error } = await supabaseClient
    .from("noir_admin_messages")
    .select("id, body, created_at")
    .eq("recipient_user_id", noirUser.id)
    .order("created_at", { ascending: false })
    .limit(50);

  list.replaceChildren();
  if (error) {
    console.error("NOIR Benachrichtigungen:", error);
    list.textContent = "Benachrichtigungen konnten nicht geladen werden.";
    if (count) count.hidden = true;
    return;
  }

  const readKey = "noir_read_notifications_" + noirUser.id;
  // Beim ersten Aufruf gelten bereits vorhandene Nachrichten als Bestand.
  // Der rote Punkt soll erst bei danach neu eingehenden Nachrichten erscheinen.
  let storedReadIds = localStorage.getItem(readKey);
  if (storedReadIds === null) {
    const initialReadIds = (messages || []).map(message => String(message.id));
    saveJSON(readKey, initialReadIds);
    storedReadIds = JSON.stringify(initialReadIds);
  }
  let readIdList = [];
  try {
    readIdList = JSON.parse(storedReadIds) || [];
  } catch (_) {
    readIdList = [];
  }
  const readIds = new Set(readIdList.map(String));
  const unread = (messages || []).filter(message => !readIds.has(String(message.id)));

  if (count) {
    count.textContent = "•";
    count.hidden = unread.length === 0;
    count.classList.toggle("has-unread", unread.length > 0);
    count.setAttribute("aria-label", unread.length + " ungelesene Benachrichtigungen");
  }

  const toolbar = document.createElement("div");
  toolbar.className = "notification-toolbar";
  const markAll = document.createElement("button");
  markAll.type = "button";
  markAll.className = "notification-action";
  markAll.textContent = "Alle gelesen";
  markAll.disabled = unread.length === 0;
  markAll.addEventListener("click", () => {
    (messages || []).forEach(message => readIds.add(String(message.id)));
    saveJSON(readKey, Array.from(readIds));
    renderChatNotifications();
  });
  toolbar.appendChild(markAll);
  list.appendChild(toolbar);

  if (!messages?.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Du hast derzeit keine Benachrichtigungen.";
    list.appendChild(empty);
    return;
  }

  messages.forEach(message => {
    const rawBody = String(message.body || "");
    const isEvent = rawBody.startsWith("[NOIR_EVENT_NOTIFICATION]") || rawBody.startsWith("🎉 EVENT-ANKÜNDIGUNG");
    const isAppNotice = rawBody.startsWith("[📢 APP-BENACHRICHTIGUNG] ");
    let titleText = "Nachricht vom NOIR-Team";
    let visibleBody = rawBody;

    if (isEvent) {
      titleText = "🎉 Event-Benachrichtigung";
      visibleBody = rawBody
        .replace(/^\[NOIR_EVENT_NOTIFICATION\]\n?/, "")
        .replace(/^🎉 EVENT-ANKÜNDIGUNG\n?/, "");
    } else if (isAppNotice) {
      const firstLine = rawBody.split("\n", 1)[0];
      titleText = "📢 " + firstLine.replace("[📢 APP-BENACHRICHTIGUNG] ", "");
      visibleBody = rawBody.slice(firstLine.length).replace(/^\n/, "");
    }

    const item = document.createElement("article");
    item.className = "chat-notification-item";
    if (!readIds.has(String(message.id))) item.classList.add("is-unread");

    const icon = document.createElement("span");
    icon.className = "chat-notification-icon";
    icon.textContent = isEvent ? "🎉" : isAppNotice ? "📢" : "✦";

    const content = document.createElement("div");
    content.className = "chat-notification-content";
    const title = document.createElement("strong");
    title.textContent = titleText;
    const body = document.createElement("p");
    body.textContent = visibleBody;
    const date = document.createElement("time");
    date.dateTime = message.created_at || "";
    date.textContent = message.created_at
      ? new Date(message.created_at).toLocaleString("de-DE")
      : "";
    content.append(title, body, date);

    const actions = document.createElement("div");
    actions.className = "notification-item-actions";
    if (!readIds.has(String(message.id))) {
      const markRead = document.createElement("button");
      markRead.type = "button";
      markRead.className = "notification-action";
      markRead.textContent = "Gelesen";
      markRead.addEventListener("click", () => {
        readIds.add(String(message.id));
        saveJSON(readKey, Array.from(readIds));
        renderChatNotifications();
      });
      actions.appendChild(markRead);
    }

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "notification-action danger";
    remove.textContent = "Löschen";
    remove.addEventListener("click", async () => {
      remove.disabled = true;
      const { error: deleteError } = await supabaseClient
        .from("noir_admin_messages")
        .delete()
        .eq("id", message.id)
        .eq("recipient_user_id", noirUser.id);
      if (deleteError) {
        console.error("NOIR Benachrichtigung löschen:", deleteError);
        toast("Benachrichtigung konnte nicht gelöscht werden.");
        remove.disabled = false;
        return;
      }
      readIds.delete(String(message.id));
      saveJSON(readKey, Array.from(readIds));
      renderChatNotifications();
    });
    actions.appendChild(remove);

    item.append(icon, content, actions);
    list.appendChild(item);
  });
}

function chatPreviewText(message) {
  if (!message) return "Unterhaltung öffnen";
  const content = String(message.content || "").replace(/\s+/g, " ").trim();
  return message.role === "user" ? `Du: ${content}` : content;
}

function chatTimeLabel(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("de-AT", { day: "2-digit", month: "2-digit" });
}

function isChatUnread(session, messages) {
  const latest = (messages || []).filter(message => message.role === "assistant")
    .sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)).at(-1);
  return Boolean(latest && new Date(latest.created_at || 0).getTime() >
    new Date(session.lastReadAt || session.createdAt || 0).getTime());
}

function switchChatSection(section) {
  const notifications = section === "notifications";
  $("chatPanel")?.classList.toggle("active", !notifications);
  $("notificationsPanel")?.classList.toggle("active", notifications);
  if ($("chatPanel")) $("chatPanel").hidden = notifications;
  if ($("notificationsPanel")) $("notificationsPanel").hidden = !notifications;
  $("chatTabButton")?.classList.toggle("active", !notifications);
  $("notificationsTabButton")?.classList.toggle("active", notifications);
  $("chatTabButton")?.setAttribute("aria-selected", String(!notifications));
  $("notificationsTabButton")?.setAttribute("aria-selected", String(notifications));
}

function renderChatList() {
  const container = $("chatList");
  if (!container) return;
  container.replaceChildren();

  const visibleSessions = chatSessions.filter(session => {
    if (session.pending) return false;
    const history = chats[session.id] || [];
    return history.some(message => message.role === "user" && String(message.content || "").trim());
  });

  if (!visibleSessions.length) {
    container.innerHTML = `<p class="empty-state">Deine Unterhaltungen erscheinen hier.</p>`;
    return;
  }

  visibleSessions
  .slice().sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
  }).forEach(session => {
    const character = getCharacterById(session.characterId);
    const messages = chats[session.id] || [];
    const latest = messages.slice().sort((a, b) =>
      new Date(a.created_at || 0) - new Date(b.created_at || 0)).at(-1);
    const item = document.createElement("article");
    item.className = "chat-list-item";

    const actions = document.createElement("div");
    actions.className = "chat-list-actions";
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "chat-action-pin";
    pin.textContent = session.pinned ? "Lösen" : "Anpinnen";
    pin.addEventListener("click", () => {
      session.pinned = !session.pinned;
      saveSessions();
      renderChatList();
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "chat-action-delete";
    remove.textContent = "Löschen";
    remove.addEventListener("click", async () => {
      if (!confirm("Diesen Chat wirklich löschen?")) return;
      if (session.cloudId && supabaseClient && noirUser) {
        const { error } = await supabaseClient.from("chats").delete()
          .eq("id", session.cloudId).eq("user_id", noirUser.id);
        if (error) { toast("Chat konnte nicht gelöscht werden."); return; }
      }
      chatSessions = chatSessions.filter(entry => entry.id !== session.id);
      delete chats[session.id];
      if (activeChatId === session.id) { activeChatId = null; activeCharacter = null; }
      saveSessions(); saveChats(); renderChatList();
    });
    const rename = document.createElement("button");
    rename.type = "button";
    rename.className = "chat-action-rename";
    rename.textContent = "Umbenennen";
    rename.addEventListener("click", () => {
      const currentTitle = session.title || character?.name || session.characterName || "Chat";
      const nextTitle = prompt("Name des gespeicherten Chats:", currentTitle);
      if (nextTitle === null) return;
      const cleanTitle = nextTitle.trim().slice(0, 60);
      if (!cleanTitle) return toast("Bitte gib einen Chatnamen ein.");
      session.title = cleanTitle;
      session.updatedAt = new Date().toISOString();
      saveSessions();
      renderChatList();
      toast("Chatname gespeichert.");
    });
    actions.append(pin, rename, remove);

    const content = document.createElement("div");
    content.className = "chat-list-content";
    const open = document.createElement("button");
    open.type = "button";
    open.className = "chat-list-open";
    const avatar = document.createElement("span");
    avatar.className = "chat-list-avatar";
    avatar.innerHTML = getCharacterAvatar(character || { name: session.characterName, avatar: "✨" });
    const image = avatar.querySelector("img");
    if (image) image.addEventListener("error", () => { avatar.textContent = character?.avatar || "✨"; }, { once: true });

    const details = document.createElement("span");
    details.className = "chat-list-details";
    const name = document.createElement("strong");
    name.className = "noir-no-translate";
    name.textContent = session.title || character?.name || session.characterName || "Chat";
    const preview = document.createElement("small");
    preview.textContent = chatPreviewText(latest);
    details.append(name, preview);

    const meta = document.createElement("span");
    meta.className = "chat-list-meta";
    const time = document.createElement("time");
    time.textContent = chatTimeLabel(latest?.created_at || session.updatedAt || session.createdAt);
    const dot = document.createElement("span");
    dot.className = "chat-unread-dot";
    dot.hidden = !isChatUnread(session, messages);
    dot.setAttribute("aria-label", dot.hidden ? "" : "Ungelesene Nachricht");
    meta.append(time, dot);
    open.append(avatar, details, meta);
    open.addEventListener("click", () => {
      if (item.dataset.suppressClick === "true") {
        item.dataset.suppressClick = "false";
        return;
      }
      openChat(session.characterId, session.id);
    });
    content.appendChild(open);
    item.append(actions, content);

    let startPoint = null;
    item.addEventListener("pointerdown", event => {
      if (!event.target.closest(".chat-list-actions button")) startPoint = { x: event.clientX, y: event.clientY };
    });
    item.addEventListener("pointerup", event => {
      if (!startPoint) return;
      const dx = event.clientX - startPoint.x;
      const dy = event.clientY - startPoint.y;
      startPoint = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        item.dataset.suppressClick = "true";
        item.classList.toggle("swiped", dx < 0);
      }
    });
    item.addEventListener("pointercancel", () => { startPoint = null; });
    container.appendChild(item);
  });

  // Die Chatliste wird vollständig dynamisch aufgebaut. Deshalb direkt nach
  // dem Rendern übersetzen und unbekannte Texte an den Übersetzungsdienst geben.
}

/* ---------- 37. NEUEN CHAT STARTEN ---------- */

function openNewChatDialog() {
  const select = $("newChatCharacterSelect");
  const dialog = $("newChatDialog");
  if (!select || !dialog) return;
  const available = getVisibleCharacters();
  select.replaceChildren();
  available.forEach((character) => {
    const option = document.createElement("option");
    option.value = String(character.local_id || character.id);
    option.dataset.noTranslate = "true";
    option.textContent = `${character.name} · ${character.category || "Eigene"}`;
    select.appendChild(option);
  });
  if (!available.length) {
    toast("Es sind keine Charaktere verfügbar.");
    return;
  }
  if (!dialog.open) dialog.showModal();
}

async function confirmNewChat() {
  const characterId = $("newChatCharacterSelect")?.value;
  const character = getCharacterById(characterId) || defaultCharacters.find((item) => item.id === characterId);
  if (!character) {
    toast("Bitte wähle einen Charakter aus.");
    return;
  }
  const storyId = pendingStoryId;
  pendingStoryId = null;
  try {
    const session = await createChatSession(character);
    if (storyId) {
      session.storyId = storyId;
      const story = stories.find((item) => String(item.id) === String(storyId));
      if (story) {
        session.title = `${story.name} · ${character.name}`;
        // Story-Zuordnung auch in der Cloud sichern, damit sie nach erneutem Laden erhalten bleibt.
        if (session.cloudId && noirUser && supabaseClient) {
          const { error } = await supabaseClient
            .from("chats")
            .update({ title: session.title, updated_at: new Date().toISOString() })
            .eq("id", session.cloudId)
            .eq("user_id", noirUser.id);
          if (error) console.error("NOIR Story-Chat-Titel konnte nicht synchronisiert werden:", error);
        }
      }
      session.updatedAt = new Date().toISOString();
      saveSessions();
    }
    $("newChatDialog")?.close();
    await openChat(character.local_id || character.id, session.id);
  } catch (error) {
    console.error("NOIR neuen Chat starten:", error);
    toast("Neuer Chat konnte nicht gestartet werden.");
  }
}

async function startNewChat() {
  pendingStoryId = null;
  openNewChatDialog();
}


/* ---------- COMMUNITY VIDEO FEED ---------- */
let communityPosts = [];
let activeCommentPostId = null;

function feedUsername(user = noirUser) {
  const meta = user?.user_metadata || {};
  return meta.username || meta.user_name || meta.full_name || user?.email?.split("@")[0] || "NOIR User";
}
function feedUserAvatar(user = noirUser) {
  const meta = user?.user_metadata || {};
  return meta.avatar_url || meta.picture || "";
}
function openFeedUpload() {
  if (!noirUser) { $("authDialog")?.showModal(); toast("Bitte melde dich an, um ein Video hochzuladen."); return; }
  const select = $("feedCharacterSelect");
  const list = getVisibleCharacters().filter(ch => String(ch.owner_id || "") === String(noirUser.id) || ch.starter || ch.is_public);
  select.replaceChildren();
  list.forEach(ch => { const o=document.createElement("option"); o.value=String(ch.local_id||ch.id); o.textContent=ch.name; select.append(o); });
  if (!list.length) { toast("Erstelle zuerst einen Charakter."); return; }
  $("feedUploadDialog")?.showModal();
}
async function loadCommunityFeed() {
  const root=$("communityFeed"); if(!root) return;
  if(!supabaseClient) { root.innerHTML='<div class="feed-empty"><strong>Feed nicht erreichbar</strong><p>Die Verbindung zur Community fehlt.</p></div>'; return; }
  try {
    const {data,error}=await supabaseClient.from("noir_community_posts").select("*").order("created_at",{ascending:false}).limit(30);
    if(error) throw error;
    communityPosts=data||[];
    renderCommunityFeed();
  } catch(error) {
    console.error("NOIR Community Feed:",error);
    root.innerHTML='<div class="feed-empty"><strong>Community-Feed wird eingerichtet</strong><p>Bitte führe zuerst die Community-Feed-SQL-Migration in Supabase aus.</p></div>';
  }
}
function renderCommunityFeed() {
  const root=$("communityFeed"); if(!root) return;
  if(!communityPosts.length) {
    root.innerHTML='<div class="feed-empty"><strong>Noch keine Videos</strong><p>Sei die erste Person, die eine Geschichte teilt.</p><button type="button" id="feedEmptyUploadBtn">＋ Video hochladen</button></div>';
    $("feedEmptyUploadBtn")?.addEventListener("click",openFeedUpload);
    return;
  }
  root.innerHTML=communityPosts.map(post=>{
    const avatar=post.creator_avatar ? '<img src="'+escapeHTML(post.creator_avatar)+'" alt="">' : '<span>◉</span>';
    return '<article class="feed-post" data-post-id="'+escapeHTML(post.id)+'">'+
      '<video class="feed-video" src="'+escapeHTML(post.video_url)+'" playsinline loop autoplay muted></video>'+
      '<button class="feed-mute" data-feed-action="mute" aria-label="Ton ein- oder ausschalten">🔇</button>'+
      '<div class="feed-gradient"></div>'+
      (post.caption?'<p class="feed-caption">'+escapeHTML(post.caption)+'</p>':'')+
      '<button class="feed-story-btn" data-feed-action="story">✦ &nbsp;Lass deine Geschichte beginnen</button>'+
      '<div class="feed-bottom-row"><button class="feed-creator" data-feed-action="profile">'+
      '<span class="feed-avatar">'+avatar+'</span><span class="feed-creator-text"><strong>'+escapeHTML(post.character_name)+'</strong><small>'+escapeHTML(post.creator_username)+'</small></span></button>'+
      '<div class="feed-actions"><button data-feed-action="like" aria-label="Gefällt mir">♡<small>'+Number(post.like_count||0)+'</small></button><button data-feed-action="comments" aria-label="Kommentare">▢</button><button data-feed-action="share" aria-label="Teilen">➦</button></div></div></article>';
  }).join("");
}
async function publishCommunityVideo(event) {
  event.preventDefault();
  if(!noirUser||!supabaseClient) { $("authDialog")?.showModal(); return; }
  const file=$("feedVideoFile")?.files?.[0], character=getCharacterById($("feedCharacterSelect")?.value);
  if(!file||!character) { toast("Bitte wähle ein Video und einen Charakter."); return; }
  if(!/^video\/(mp4|webm|quicktime)$/.test(file.type)||file.size>50*1024*1024) { toast("Bitte MP4, WebM oder MOV bis maximal 50 MB verwenden."); return; }
  const button=$("feedPublishBtn"); button.disabled=true; button.textContent="Wird hochgeladen …";
  try {
    const postId=makeId(), ext=(file.name.split(".").pop()||"mp4").toLowerCase(), path=noirUser.id+"/"+postId+"."+ext;
    const upload=await supabaseClient.storage.from("noir-community-videos").upload(path,file,{contentType:file.type,upsert:false});
    if(upload.error) throw upload.error;
    const {data:publicData}=supabaseClient.storage.from("noir-community-videos").getPublicUrl(path);
    const {error}=await supabaseClient.from("noir_community_posts").insert({
      id:postId,user_id:noirUser.id,character_id:String(character.local_id||character.id),
      character_name:character.name,character_image:getCharacterImage(character)||null,
      video_path:path,video_url:publicData.publicUrl,caption:$("feedCaption").value.trim(),
      creator_username:feedUsername(),creator_avatar:feedUserAvatar()
    });
    if(error) throw error;
    $("feedUploadDialog").close(); $("feedUploadForm").reset(); await loadCommunityFeed(); toast("Dein Video wurde veröffentlicht.");
  } catch(error) { console.error(error); toast("Upload fehlgeschlagen: "+(error.message||"Bitte später erneut versuchen.")); }
  finally { button.disabled=false; button.textContent="Video veröffentlichen"; }
}
async function handleFeedAction(event) {
  const button=event.target.closest("[data-feed-action]"); if(!button) return;
  const postEl=button.closest(".feed-post"), post=communityPosts.find(p=>String(p.id)===String(postEl?.dataset.postId));
  if(!post) return;
  const action=button.dataset.feedAction;
  if(action==="mute") { const video=postEl.querySelector("video"); video.muted=!video.muted; button.textContent=video.muted?"🔇":"🔊"; }
  if(action==="story") {
    const ch=getCharacterById(post.character_id)||characters.find(c=>String(c.local_id||c.id)===String(post.character_id));
    if(!ch) { toast("Der Charakter ist nicht verfügbar."); return; }
    if(!noirUser) { $("authDialog")?.showModal(); return; }
    const session=await createChatSession(ch); await openChat(ch.local_id||ch.id,session.id);
  }
  if(action==="like") {
    if(!noirUser) { $("authDialog")?.showModal(); return; }
    try {
      const {data:existing,error:findError}=await supabaseClient.from("noir_community_likes").select("post_id").eq("post_id",post.id).eq("user_id",noirUser.id).maybeSingle();
      if(findError) throw findError;
      if(existing) { const r=await supabaseClient.from("noir_community_likes").delete().eq("post_id",post.id).eq("user_id",noirUser.id); if(r.error) throw r.error; post.like_count=Math.max(0,Number(post.like_count||0)-1); }
      else { const r=await supabaseClient.from("noir_community_likes").insert({post_id:post.id,user_id:noirUser.id}); if(r.error) throw r.error; post.like_count=Number(post.like_count||0)+1; }
      renderCommunityFeed();
    } catch(error) { console.error(error); toast("Like konnte nicht gespeichert werden."); }
  }
  if(action==="comments") { activeCommentPostId=post.id; await loadFeedComments(post.id); $("feedCommentsDialog")?.showModal(); }
  if(action==="share") {
    const url=new URL(location.href); url.searchParams.set("post",post.id);
    try { await navigator.clipboard.writeText(url.toString()); toast("Link kopiert."); } catch { toast(url.toString()); }
  }
  if(action==="profile") { const avatar=post.creator_avatar ? '<img src="'+escapeHTML(post.creator_avatar)+'" alt="">' : '<span>◉</span>'; $("feedProfileContent").innerHTML='<div class="feed-profile-avatar">'+avatar+'</div><h2>'+escapeHTML(post.creator_username)+'</h2><p>NOIR Creator</p><div class="feed-profile-character">Charakter: <strong>'+escapeHTML(post.character_name)+'</strong></div>'; $("feedProfileDialog")?.showModal(); }
}
async function loadFeedComments(postId) {
  const root=$("feedCommentsList"); root.textContent="Lade Kommentare …";
  try {
    const {data,error}=await supabaseClient.from("noir_community_comments").select("*").eq("post_id",postId).order("created_at",{ascending:true});
    if(error) throw error;
    root.innerHTML=(data||[]).map(c=>'<p class="feed-comment"><strong>'+escapeHTML(c.username)+'</strong> '+escapeHTML(c.body)+'</p>').join("")||'<p class="feed-no-comments">Noch keine Kommentare.</p>';
  } catch(error) { root.textContent="Kommentare konnten nicht geladen werden."; }
}
async function submitFeedComment(event) {
  event.preventDefault();
  if(!noirUser) { $("authDialog")?.showModal(); return; }
  const body=$("feedCommentInput").value.trim(); if(!body||!activeCommentPostId) return;
  const {error}=await supabaseClient.from("noir_community_comments").insert({post_id:activeCommentPostId,user_id:noirUser.id,username:feedUsername(),body});
  if(error) { toast("Kommentar konnte nicht gespeichert werden."); return; }
  $("feedCommentInput").value=""; await loadFeedComments(activeCommentPostId);
}

/* ---------- 38. NAVIGATION UND EVENTS ---------- */

function bindNavigation() {
  document.querySelectorAll(".bottom-nav button[data-view]").forEach(
    (button) => {
      button.addEventListener("click", () => {
        showView(button.dataset.view);
        if (button.dataset.view === "profileView" && !noirUser) {
          openProfileAuthPrompt();
        }
      });
    }
  );

  $("openShopBtn")?.addEventListener("click", () => {
    showView("walletView");
    renderNoirShop();
  });

  $("openWalletBtn")?.addEventListener("click", () => {
    showView("walletView");
    refreshNoirWallet();
  });
  $("walletBackBtn")?.addEventListener("click", () => showView("profileView"));

  $("homeLogo")?.addEventListener("click", (event) => {
    event.preventDefault();
    showView("homeView");
  });

  $("backHomeBtn")?.addEventListener("click", () => {
    showView("chatsView");
  });

  $("accountBtn")?.addEventListener("click", () => {
    if (noirUser) {
      showView("profileView");
    } else {
      $("authDialog")?.showModal();
    }
  });

  const openGlobalSettings = () => {
    renderGlobalSettings();
    $("settingsDialog")?.showModal();
  };
  $("settingsBtn")?.addEventListener("click", openGlobalSettings);
  $("profileSettingsBtn")?.addEventListener("click", openGlobalSettings);

  // Chat-Einstellungen zentral und delegiert öffnen, damit der Button auch
  // nach View-Wechseln bzw. erneut gerenderten Chat-Headern zuverlässig reagiert.
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("#chatSettingsBtn");
    if (!trigger) return;
    event.preventDefault();
    event.stopPropagation();
    const dialog = $("chatSettingsDialog");
    if (!activeCharacter) {
      toast("Bitte öffne zuerst einen Charakter-Chat.");
      return;
    }
    try {
      renderChatSettings();
      if (dialog && !dialog.open) dialog.showModal();
    } catch (error) {
      console.error("NOIR Chat-Einstellungen konnten nicht geöffnet werden:", error);
      toast("Chat-Einstellungen konnten nicht geöffnet werden. Bitte lade die Seite neu.");
    }
  }, true);
 
  // Reset-Aktion global delegieren: Der Archiv-Tab wird dynamisch neu aufgebaut.
  document.addEventListener("click", (event) => {
    if (event.target.closest("#restoreOriginalCharacterBtn")) {
      event.preventDefault();
      const session = chatSessions.find(item => String(item.id) === String(activeChatId));
      if (!session) return toast("Der aktuelle Chat konnte nicht gefunden werden. Bitte öffne ihn erneut.");
      const warning = $("restoreCharacterConfirmDialog");
      if (!warning) return toast("Das Bestätigungsfenster fehlt. Bitte lade die App neu.");
      if (!warning.open) warning.showModal();
      return;
    }
    if (event.target.closest("#cancelRestoreCharacterBtn")) {
      event.preventDefault();
      $("restoreCharacterConfirmDialog")?.close();
      return;
    }
    if (!event.target.closest("#confirmRestoreCharacterBtn")) return;
    event.preventDefault();
    void (async () => {
      const session = chatSessions.find(item => String(item.id) === String(activeChatId));
      if (!session) {
        $("restoreCharacterConfirmDialog")?.close();
        return toast("Der aktuelle Chat konnte nicht gefunden werden. Bitte öffne ihn erneut.");
      }
      const currentId = String(activeCharacter?.local_id || activeCharacter?.id || session.characterId || "");
      const originalId = String(session.originalCharacterId || currentId);
      const original = defaultCharacters.find(item =>
        String(item.id || "") === originalId || String(item.local_id || "") === originalId
      ) || defaultCharacters.find(item =>
        String(item.id || "") === currentId || String(item.local_id || "") === currentId
      );
      if (!original) return toast("Für diesen Charakter wurde keine ursprüngliche NOIR-Vorlage gefunden.");

      const button = $("confirmRestoreCharacterBtn");
      if (button) { button.disabled = true; button.textContent = "Wird zurückgesetzt …"; }
      try {
        if (session.cloudId && noirUser && supabaseClient) {
          const { error } = await supabaseClient.from("messages").delete()
            .eq("chat_id", session.cloudId).eq("user_id", noirUser.id);
          if (error) throw error;
        }
        chats[session.id] = [];
        saveChats();

        const restored = { ...original, starter: true, owner_id: null, is_public: true };
        const restoredId = String(restored.local_id || restored.id);
        characters = characters.filter(item => String(item.local_id || item.id || "") !== restoredId);
        characters.push({ ...restored });
        saveCharacters();

        session.characterId = restoredId;
        session.originalCharacterId = restoredId;
        session.characterName = restored.name;
        session.title = restored.name;
        session.updatedAt = new Date().toISOString();
        activeCharacter = { ...restored };

        if (session.cloudId && noirUser && supabaseClient) {
          const { error } = await supabaseClient.from("chats")
            .update({ character_id: restoredId, title: restored.name, updated_at: session.updatedAt })
            .eq("id", session.cloudId).eq("user_id", noirUser.id);
          if (error) throw error;
        }
        saveSessions();
        $("chatAvatar").innerHTML = getCharacterAvatar(activeCharacter);
        $("chatName").textContent = restored.name;
        if ($("messageInput")) $("messageInput").value = "";

        // Die Vorstellung erscheint als einklappbare rechte Info-Blase;
        // die eigentliche Eröffnung bleibt die erste linke Charakter-Nachricht.
        const openingMessage = restored.greeting?.trim();
        if (openingMessage) {
          const greetingMessage = addMessage("assistant", openingMessage);
          if (greetingMessage) await safelySaveCloudMessage(session, greetingMessage);
        }
        renderMessages();
        renderChatList();
        $("restoreCharacterConfirmDialog")?.close();
        $("chatSettingsDialog")?.close();
        toast("Ursprünglicher Charakter wiederhergestellt. Vorstellung und Eröffnung wurden neu angezeigt.");
      } catch (error) {
        console.error("NOIR: Charakter-Reset fehlgeschlagen:", error);
        toast("Zurücksetzen fehlgeschlagen: " + (error?.message || "Unbekannter Fehler"));
      } finally {
        if (button) { button.disabled = false; button.textContent = "Zurücksetzen"; }
      }
    })();
  }, true);

  document.querySelectorAll("[data-chat-tab]").forEach(button => {
    button.addEventListener("click", () => switchChatSection(button.dataset.chatTab));
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".chat-list-item")) {
      document.querySelectorAll(".chat-list-item.swiped").forEach(item => item.classList.remove("swiped"));
    }
  });

  $("newChatBtn")?.addEventListener("click", startNewChat);
  $("feedUploadBtn")?.addEventListener("click", openFeedUpload);
  $("feedEmptyUploadBtn")?.addEventListener("click", openFeedUpload);
  $("feedSearchBtn")?.addEventListener("click", () => showView("searchView"));
  $("communityFeed")?.addEventListener("click", handleFeedAction);
  $("feedUploadForm")?.addEventListener("submit", publishCommunityVideo);
  $("feedCommentForm")?.addEventListener("submit", submitFeedComment);
  $("relationshipRewardsBtn")?.addEventListener("click", openRelationshipRewards);

  $("chatHistoryBtn")?.addEventListener("click", () => {
    renderChatList();
    showView("chatsView");
  });

  let characterSearchTimer = null;
  let globalSearchTimer = null;
  $("searchInput")?.addEventListener("input", () => {
    clearTimeout(characterSearchTimer);
    characterSearchTimer = setTimeout(renderCharacters, 100);
  });

  $("globalSearchInput")?.addEventListener("input", (event) => {
    const value = event.target.value;
    clearTimeout(globalSearchTimer);
    globalSearchTimer = setTimeout(() => renderSearchResults(value), 100);
  });
  bindDiscoverFilters();

 document.addEventListener("click", (event) => {
  const button = event.target.closest(
    "#categoryList .category[data-category], #searchView .category[data-category]"
  );

  if (!button) return;

  selectedCategory = button.dataset.category;

  document.querySelectorAll(
    "#categoryList .category, #searchView .category"
  ).forEach((item) => {
    item.classList.toggle(
      "active",
      item.dataset.category === selectedCategory
    );
  });

  renderCharacters();
  renderSearchResults($("globalSearchInput")?.value || "");
});
}

/* ---------- 39. DIALOG-EVENTS ---------- */

function bindDialogs() {
  $("openNoirModelDialogBtn")?.addEventListener("click", () => $("noirModelDialog")?.showModal());
  $("closeNoirModelDialog")?.addEventListener("click", () => $("noirModelDialog")?.close());
  $("newChatDialog")?.addEventListener("cancel", () => {
    pendingStoryId = null;
  });

  $("signInBtn")?.addEventListener("click", signIn);
  $("signUpBtn")?.addEventListener("click", signUp);
  $("googleSignInBtn")?.addEventListener("click", signInWithGoogle);
  $("signOutBtn")?.addEventListener("click", signOut);
  $("settingsSignOutBtn")?.addEventListener("click", signOut);

  $("authDialog")?.addEventListener("cancel", (event) => {
    if (authGateActive && !noirUser) {
      event.preventDefault();
      showMandatoryAuthGate();
    }
  });

  $("authDialog")?.addEventListener("click", (event) => {
    if (authGateActive && !noirUser && event.target === $("authDialog")) {
      event.preventDefault();
      event.stopPropagation();
      showMandatoryAuthGate();
    }
  });

  $("authDialog")?.addEventListener("close", () => {
    if (authGateActive && !noirUser) {
      queueMicrotask(() => showMandatoryAuthGate());
    }
  });

  $("closeAuthBtn")?.addEventListener("click", () => {
    if (authGateActive && !noirUser) return;
    $("authDialog")?.close();
  });

  $("confirmNewChatBtn")?.addEventListener("click", confirmNewChat);
  $("closeNewChatBtn")?.addEventListener("click", () => {
    $("newChatDialog")?.close();
    pendingStoryId = null;
  });

  $("saveMemoryBtn")?.addEventListener("click", saveMemory);
  $("deleteMemoryBtn")?.addEventListener("click", deleteMemory);

  $("closeMemoryBtn")?.addEventListener("click", () => {
    $("memoryDialog")?.close();
  });

  // Schließen-Buttons in allen Dialogfenstern
  document.querySelectorAll(
    "dialog [data-close-dialog], dialog button.close"
  ).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const dialog = button.closest("dialog");
      if (dialog?.id === "authDialog" && authGateActive && !noirUser) return;
      dialog?.close();
    });
  });
}
/* ---------- 40. CHAT-FORMULAR ---------- */

function bindChatForm() {
  if (chatFormInitialized) return;
  chatFormInitialized = true;

  $("chatForm")?.addEventListener("submit", sendMessage);

  const input = $("messageInput");

  if (input) {
    input.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height =
        Math.min(input.scrollHeight, 160) + "px";
    });

    input.addEventListener("keydown", (event) => {
      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
      ) {
        event.preventDefault();
        $("chatForm")?.requestSubmit();
      }
    });
  }
}


/* ---------- 41. APP INITIALISIEREN ---------- */

async function initializeNoir() {
  if (appInitialized) return;

  appInitialized = true;
  // Die Oberfläche wird sofort blockiert, bis Supabase den Login-Status bestätigt hat.
  lockAppForAuth();
  // Login sofort als echten modalen Dialog zeigen; Supabase prüft parallel die Sitzung.
  showMandatoryAuthGate();

 bindLanguageTranslationEvents();
  bindNavigation();
bindDialogs();
bindPrivacyDialog();
bindEditor();
bindProfile();
   bindPersonaEditor();
   bindChatPersonaMenu();

  bindChatForm();

  updateAuthUI();
renderCharacters();
loadCommunityFeed();
renderChatList();
renderProfile();
renderPersonas();
renderStories();
renderGlobalSettings();

  await initializeAuth();
  await refreshNoirModelInfo();

  // Übersetzung nach bestätigter Anmeldung sicher starten, falls eine andere
  // Sprache gewählt oder über die Gerätesprache erkannt wurde.
  setTimeout(() => {
    if (Boolean(getActiveTranslationLanguage()) && noirUser) {
      translateInterface(document.body);
    }
  }, 450);

  // Erst nach Prüfung der gespeicherten Supabase-Sitzung wird die App freigegeben.
  if (noirUser) releaseMandatoryAuthGate();
  else showMandatoryAuthGate();

  const paymentResult = new URLSearchParams(window.location.search).get("payment");
  const subscriptionResult = new URLSearchParams(window.location.search).get("subscription");
  if (paymentResult === "success" || paymentResult === "cancelled" || subscriptionResult === "success" || subscriptionResult === "cancelled") {
    window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    showView("walletView");
    if (subscriptionResult === "success") {
      toast("Dein Abo wurde bezahlt. NOIR aktiviert deine Mitgliedschaft nach der Stripe-Bestätigung.");
      let checks = 0;
      const checkSubscription = async () => {
        await renderNoirSubscriptions();
        checks += 1;
        if (checks < 8) setTimeout(checkSubscription, 2500);
      };
      setTimeout(checkSubscription, 1800);
    } else if (subscriptionResult === "cancelled") {
      toast("Der Abo-Abschluss wurde abgebrochen. Es wurde nichts berechnet.");
    } else if (paymentResult === "success") {
      toast("Zahlung eingegangen. Deine Coins werden nach der Stripe-Bestätigung gutgeschrieben.");
      let checks = 0;
      const checkPayment = async () => {
        await refreshNoirWallet();
        checks += 1;
        if (checks < 8 && paymentResult === "success") setTimeout(checkPayment, 2500);
      };
      setTimeout(checkPayment, 1800);
    } else {
      toast("Der Zahlungsvorgang wurde abgebrochen. Es wurde nichts abgebucht.");
    }
  }

  // Beim Neuladen die zuletzt geöffnete Seite wiederherstellen.
  // Nur gültige normale Ansichten übernehmen; Chat-Unterhaltungen werden separat geöffnet.
  const savedView = localStorage.getItem("noir_last_view");
  const validViews = new Set([
    "homeView",
    "searchView",
    "createView",
    "chatsView",
    "profileView",
    "walletView"
  ]);
  const startView = paymentResult
    ? "walletView"
    : (validViews.has(savedView) && $(savedView) ? savedView : "homeView");
  showView(startView);

  window.__NOIR_APP_READY = true;
  console.log("NOIR AI erfolgreich initialisiert.");
}

/* ---------- 42. START ---------- */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeNoir,
    { once: true }
  );
} else {
  initializeNoir();
}
