
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&display=swap');

/* =========================================
   NOIR AI – DESIGN SYSTEM
   ========================================= */

:root {
  color-scheme: dark;
  --bg: #09070f;
  --surface: #14111c;
  --surface-2: #1c1727;
  --surface-3: #282034;
  --purple: #b58aff;
  --purple-dark: #8052bd;
  --purple-light: #d6bdff;
  --text: #f7f2ff;
  --muted: #a69bb7;
  --border: rgba(181,138,255,.17);
  --danger: #ff7189;
  --success: #8de0ad;
  --radius: 18px;
  --shadow: 0 15px 45px rgba(0,0,0,.25);
}

* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

html {
  min-height: 100%;
  overflow-x: hidden;
  background: var(--bg);
}

body {
  min-width: 320px;
  min-height: 100vh;
  min-height: 100dvh;
  margin: 0;
  overflow-x: hidden;
  background:
    radial-gradient(ellipse at 50% -20%, rgba(101,54,151,.23), transparent 48%),
    var(--bg);
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
}

button,
input,
textarea,
select {
  font: inherit;
}

button {
  color: var(--text);
  cursor: pointer;
}

button:focus-visible,
input:focus-visible,
textarea:focus-visible,
select:focus-visible {
  outline: 2px solid var(--purple);
  outline-offset: 3px;
}

#app {
  width: 100%;
  max-width: 1500px;
  min-height: 100vh;
  margin: 0 auto;
  padding-bottom: calc(85px + env(safe-area-inset-bottom));
}

h1, h2, h3, p {
  overflow-wrap: anywhere;
}

h1, h2 {
  font-family: 'Playfair Display', serif;
}

p {
  line-height: 1.6;
}

/* =========================================
   HEADER
   ========================================= */

.topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5%;
  background: rgba(9,7,15,.9);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(20px);
}

.logo {
  color: var(--text);
  text-decoration: none;
  font-size: 25px;
  font-weight: 800;
  letter-spacing: 3px;
}

.logo span {
  color: var(--purple);
  margin-left: 4px;
}

.header-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
  margin-left: auto;
}

.header-actions button,
.chat-header > button {
  width: 43px;
  height: 43px;
  min-height: 43px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 18px;
}

/* =========================================
   SEITEN / VIEWS
   ========================================= */

.view {
  display: none;
  width: 100%;
  min-height: calc(100vh - 70px);
  padding: 28px 5% 35px;
}

.view.active {
  display: block;
}

.page-heading {
  margin: 15px 0 28px;
}

.page-heading h1 {
  margin: 8px 0;
  font-size: clamp(30px,5vw,45px);
}

.page-heading p:last-child {
  color: var(--muted);
}

.eyebrow {
  color: var(--purple);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 3px;
  text-transform: uppercase;
}

/* =========================================
   STARTSEITE / HERO
   ========================================= */

.hero {
  position: relative;
  padding: 65px 18px 45px;
  text-align: center;
}

.hero h1 {
  max-width: 850px;
  margin: 15px auto;
  font-size: clamp(36px,6vw,65px);
  line-height: 1.15;
}

.hero h1 span {
  color: var(--purple);
}

.hero p:last-child {
  max-width: 550px;
  margin: 12px auto;
  color: var(--muted);
}

/* =========================================
   SUCHFELD
   ========================================= */

.searchbar {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 650px;
  margin: 0 auto 25px;
  padding: 0 18px;
  border: 1px solid var(--border);
  border-radius: 30px;
  background: var(--surface);
  color: var(--purple);
}

.searchbar span {
  font-size: 23px;
}

.searchbar input {
  width: 100%;
  min-width: 0;
  padding: 16px 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
}

.searchbar input::placeholder {
  color: var(--muted);
}

/* =========================================
   KATEGORIEN
   ========================================= */

.category-list {
  display: flex;
  gap: 9px;
  overflow-x: auto;
  padding: 8px 0 22px;
  scrollbar-width: none;
}

.category-list::-webkit-scrollbar {
  display: none;
}

.category {
  flex-shrink: 0;
  min-height: 39px;
  padding: 9px 18px;
  border: 1px solid var(--border);
  border-radius: 30px;
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
}

.category.active,
.category:hover {
  border-color: var(--purple);
  background: var(--purple-dark);
  color: white;
}

/* =========================================
   ABSCHNITTE
   ========================================= */

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 30px 0 16px;
}

.section-heading h2 {
  margin: 0;
  font-size: 23px;
}

.section-heading > span {
  color: var(--muted);
  font-size: 12px;
}

.section-heading button {
  border: 1px solid var(--border);
  border-radius: 11px;
  padding: 9px 14px;
  background: var(--surface-2);
  color: var(--purple-light);
  font-weight: 700;
}

/* =========================================
   CHARAKTER-KARTEN
   ========================================= */

.character-grid {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 14px;
}

.character-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  transition: transform .2s,border-color .2s;
}

.character-card:hover {
  transform: translateY(-3px);
  border-color: var(--purple);
}

.character-image {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background:
    radial-gradient(circle at center,#563078,#171020 75%);
  color: var(--purple);
  font-size: 42px;
}

.character-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.character-info {
  min-width: 0;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.character-info h3 {
  margin: 0;
  min-width: 0;
}

.character-info p {
  margin: 4px 0 0;
}

.character-info .favorite-btn {
  position: static;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(181, 138, 255, 0.3);
  border-radius: 50%;
  background: rgba(181, 138, 255, 0.1);
  color: var(--purple);
  font-size: 20px;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;
}

.character-info .favorite-btn:hover {
  background: rgba(181, 138, 255, 0.22);
  transform: scale(1.08);
}

.character-info .favorite-btn.active {
  color: #ff75b5;
}

.character-category {
  color: var(--purple);
  font-size: 10px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

.character-info h3 {
  margin: 7px 0;
  font-size: 16px;
}

.character-info p {
  margin: 5px 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.character-info button {
  min-height: 36px;
  margin: 6px 5px 0 0;
  padding: 7px 11px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface-2);
  font-size: 12px;
}

.empty-state {
  grid-column: 1 / -1;
  padding: 35px 15px;
  color: var(--muted);
  text-align: center;
}

/* =========================================
   BUTTONS
   ========================================= */

.primary-btn,
.secondary-btn,
.danger-btn {
  min-height: 44px;
  padding: 12px 19px;
  border-radius: 12px;
  font-weight: 700;
}

.primary-btn {
  border: 0;
  background: linear-gradient(135deg,var(--purple-dark),var(--purple));
  color: white;
  box-shadow: 0 6px 20px rgba(128,82,189,.18);
}

.secondary-btn {
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--purple-light);
}

.danger-btn {
  border: 1px solid rgba(255,113,137,.25);
  background: rgba(100,25,45,.35);
  color: var(--danger);
}

/* =========================================
   ERSTELLEN
   ========================================= */

.create-switch {
  display: flex;
  gap: 8px;
  margin: 20px 0;
  padding: 5px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
}

.create-option {
  flex: 1;
  min-height: 43px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--muted);
  font-weight: 700;
}

.create-option.active {
  background: var(--surface-3);
  color: var(--purple-light);
}

.create-cards {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 16px;
}

.create-card {
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: 20px;
  background:
    radial-gradient(circle at top right,rgba(181,138,255,.12),transparent 55%),
    var(--surface);
}

.create-card-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 16px;
  border-radius: 15px;
  background: var(--surface-3);
  color: var(--purple);
  font-size: 25px;
}

.create-card h2 {
  font-size: 21px;
}

.create-card p {
  min-height: 65px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

.create-card button {
  width: 100%;
}

/* =========================================
   PROFIL
   ========================================= */

.profile-cover {
  position: relative;
  height: 220px;
  margin: -28px -5.6% 0;
  background:
    radial-gradient(ellipse at 50% 20%,#70459a,transparent 65%),
    linear-gradient(135deg,#261735,#100c19 70%);
  border-bottom: 1px solid var(--border);
}

.profile-cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg,var(--bg),transparent 75%);
}

.profile-avatar {
  position: absolute;
  bottom: -42px;
  left: 5%;
  display: grid;
  place-items: center;
  width: 100px;
  height: 100px;
  border: 4px solid var(--bg);
  border-radius: 50%;
  background: var(--surface-3);
  color: var(--purple);
  font-size: 35px;
  background-position: center;
  background-size: cover;
}

.profile-main {
  padding-top: 52px;
}

.profile-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.profile-title h1 {
  margin: 5px 0;
  font-size: 30px;
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(4,minmax(0,1fr));
  gap: 8px;
  margin: 22px 0;
  padding: 17px 8px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}

.profile-stats div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.profile-stats strong {
  color: var(--purple-light);
  font-size: 19px;
}

.profile-stats span {
  color: var(--muted);
  font-size: 10px;
  text-align: center;
}

.profile-bio {
  margin: 18px 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

/* =========================================
   CHATS ÜBERSICHT
   ========================================= */

.chat-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 20px;
}

.chat-list-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 15px;
  background: var(--surface);
  color: white;
  text-align: left;
}

.chat-list-open {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 6px;
  border: 0;
  background: transparent;
  color: white;
  text-align: left;
}

.chat-list-avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 52px;
  height: 52px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--surface-3);
  background-position: center;
  background-size: cover;
  color: var(--purple);
  font-size: 22px;
}

.chat-list-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.chat-list-details strong {
  font-size: 14px;
}

.chat-list-details small {
  overflow: hidden;
  color: var(--muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-list-actions {
  display: flex;
  gap: 5px;
}

.chat-rename,
.chat-delete {
  width: 36px;
  min-width: 36px;
  min-height: 36px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface-2);
}

.chat-delete {
  color: var(--danger);
}

/* =========================================
   CHAT-ANSICHT
   ========================================= */

#chatView {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: none;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  padding: 0;
  overflow: hidden;
  background: var(--bg);
}

#chatView.active {
  display: flex;
}

#chatView .chat-header {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 12px;
  min-height: 65px;
  padding: max(8px,env(safe-area-inset-top)) 13px 9px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.chat-character {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

#chatAvatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: var(--surface-3);
  background-position: center;
  background-size: cover;
  color: var(--purple);
}
#chatAvatar img {
  display: block !important;
  width: 45px !important;
  height: 45px !important;
  min-width: 45px;
  min-height: 45px;
  object-fit: cover;
  object-position: center;
  border-radius: 50%;
}
.chat-character h2 {
  margin: 0;
  font-family: 'DM Sans',sans-serif;
  font-size: 16px;
}

.chat-character p {
  margin: 3px 0 0;
  color: var(--success);
  font-size: 11px;
}

.chat-tools {
  display: flex;
  flex: 0 0 auto;
  gap: 8px;
  padding: 8px 13px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.chat-tools button {
  min-height: 34px;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface-2);
  color: var(--purple-light);
  font-size: 12px;
}

#chatView .chat-messages {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 13px;
  min-height: 0;
  padding: 18px 13px;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

#chatView .message {
  max-width: 85%;
  padding: 12px 15px;
  border: 1px solid var(--border);
  border-radius: 17px;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  animation: noirMessageIn .2s ease-out;
}

#chatView .message.assistant,
#chatView .message.assistant-message,
#chatView .message.ai-message {
  align-self: flex-start;
  border-bottom-left-radius: 5px;
  background: var(--surface-2);
  color: #eee8f8;
}

#chatView .message.user,
#chatView .message.user-message {
  align-self: flex-end;
  border-bottom-right-radius: 5px;
  background: linear-gradient(135deg,#7045a5,#49306d);
  color: white;
}

#chatView .message-content {
  max-width: 100%;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

#chatView .chat-input-area {
  display: flex;
  flex: 0 0 auto;
  align-items: flex-end;
  gap: 8px;
  padding: 10px 12px;
  padding-bottom: max(10px,env(safe-area-inset-bottom));
  border-top: 1px solid var(--border);
  background: var(--surface);
}

#chatView #messageInput {
  flex: 1;
  min-width: 0;
  height: 48px;
  min-height: 48px;
  max-height: 120px;
  padding: 12px;
  resize: none;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 13px;
  outline: none;
  background: var(--surface-2);
  color: white;
  line-height: 1.5;
}

#chatView #sendBtn {
  flex: 0 0 48px;
  width: 48px;
  min-width: 48px;
  min-height: 48px;
  border: 0;
  border-radius: 13px;
  background: linear-gradient(135deg,var(--purple-dark),var(--purple));
  color: white;
}

/* Alte Nachrichtenklassen kompatibel halten */
#chatView .ai-message {
  align-self: flex-start;
}

#chatView .user-message {
  align-self: flex-end;
}

@keyframes noirMessageIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

/* =========================================
   UNTERE NAVIGATION
   ========================================= */

.bottom-nav {
  position: fixed;
  z-index: 150;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 2px;
  padding: 7px 4px calc(7px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--border);
  background: rgba(17,14,24,.97);
  backdrop-filter: blur(20px);
}

.bottom-nav button {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  min-height: 53px;
  padding: 4px 1px;
  border: 0;
  background: transparent;
  color: var(--muted);
}

.bottom-nav button span {
  font-size: 21px;
  line-height: 1;
}

.bottom-nav button small {
  font-size: 9px;
  white-space: nowrap;
}

.bottom-nav button.active {
  color: var(--purple);
}

#app:has(#chatView.active) .bottom-nav {
  display: none !important;
}

.bottom-nav[hidden] {
  display: none !important;
}

/* =========================================
   DIALOGE
   ========================================= */

dialog {
  width: min(92%,540px);
  max-width: 540px;
  max-height: 88vh;
  max-height: 88dvh;
  padding: 24px;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 22px;
  background: #17121f;
  color: var(--text);
  box-shadow: var(--shadow);
}

dialog::backdrop {
  background: rgba(0,0,0,.78);
  backdrop-filter: blur(6px);
}

.dialog-content,
#authForm,
#editorForm,
#storyForm {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

dialog h2 {
  margin: 0 0 8px;
  font-size: 24px;
}

dialog p {
  color: var(--muted);
}

.close {
  align-self: flex-end;
  width: 38px;
  min-height: 38px;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 27px;
}

dialog input:not([type="checkbox"]):not([type="file"]),
dialog textarea,
dialog select {
  width: 100%;
  min-height: 44px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 11px;
  background: var(--surface);
  color: white;
}

dialog textarea {
  min-height: 90px;
  resize: vertical;
}

dialog label {
  color: var(--muted);
  font-size: 13px;
}

dialog input[type="checkbox"] {
  accent-color: var(--purple);
}

#previewAvatar {
  display: grid;
  place-items: center;
  width: 100px;
  height: 100px;
  margin: 0 auto;
  overflow: hidden;
  border-radius: 50%;
  background: var(--surface-3);
  background-position: center;
  background-size: cover;
  color: var(--purple);
  font-size: 34px;
}

#deleteChar {
  background: rgba(100,25,45,.35) !important;
  color: var(--danger) !important;
}

#authStatus {
  color: var(--muted);
  font-size: 13px;
}

/* =========================================
   GEDÄCHTNIS UND EINSTELLUNGEN
   ========================================= */

#generalSettings,
#adminSettings,
#chatSettingsContent {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

#generalSettings > *,
#adminSettings > *,
#chatSettingsContent > * {
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
}

#memoryText {
  min-height: 180px;
}

/* =========================================
   TOAST
   ========================================= */

#toast {
  position: fixed;
  z-index: 500;
  bottom: calc(85px + env(safe-area-inset-bottom));
  left: 50%;
  width: max-content;
  max-width: 90%;
  padding: 13px 19px;
  transform: translate(-50%,20px);
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
  color: white;
  opacity: 0;
  pointer-events: none;
  text-align: center;
  transition: .25s;
}

#toast.show {
  transform: translate(-50%,0);
  opacity: 1;
}

/* =========================================
   RESPONSIVE
   ========================================= */

@media (min-width: 700px) {
  .character-grid {
    grid-template-columns: repeat(3,minmax(0,1fr));
    gap: 18px;
  }

  .view {
    padding-right: 28px;
    padding-left: 28px;
  }

  .profile-cover {
    margin-right: -28px;
    margin-left: -28px;
  }
}

@media (min-width: 1100px) {
  .character-grid {
    grid-template-columns: repeat(4,minmax(0,1fr));
  }

  .bottom-nav {
    right: auto;
    left: 50%;
    width: min(700px,90%);
    transform: translateX(-50%);
    border: 1px solid var(--border);
    border-bottom: 0;
    border-radius: 18px 18px 0 0;
  }
}

@media (max-width: 600px) {
  .topbar {
    height: 62px;
    padding: 0 17px;
  }

  .view {
    padding: 18px 16px 30px;
  }

  .hero {
    padding: 38px 5px 27px;
  }

  .hero h1 {
    font-size: 36px;
  }

  .character-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
    gap: 10px;
  }

  .character-info {
    padding: 10px;
  }

  .character-info h3 {
    font-size: 15px;
  }

  .create-cards {
    grid-template-columns: 1fr;
  }

  .create-card p {
    min-height: 0;
  }

  .profile-cover {
    height: 175px;
    margin: -18px -16px 0;
  }

  .profile-avatar {
    left: 16px;
    width: 88px;
    height: 88px;
  }

  .profile-stats {
    grid-template-columns: repeat(4,minmax(0,1fr));
  }

  .profile-stats strong {
    font-size: 17px;
  }

  .profile-stats span {
    font-size: 9px;
  }

  .section-heading h2 {
    font-size: 20px;
  }
}

@media (max-width: 360px) {
  .view {
    padding-right: 12px;
    padding-left: 12px;
  }

  .character-grid {
    gap: 8px;
  }

  .bottom-nav button small {
    font-size: 8px;
  }
}
/* NOIR Profil Emoji-Icons */

.profile-input-wrap,
.profile-bio-wrap {
  position: relative;
  width: 100%;
}

.profile-input-wrap input {
  width: 100%;
  padding-right: 48px;
  box-sizing: border-box;
}

.profile-bio-wrap textarea {
  width: 100%;
  min-height: 120px;
  padding: 12px 45px 40px 12px;
  box-sizing: border-box;
}

.profile-emoji-toggle {
  background: transparent;
  color: #fff;
  border: 1px solid #fff;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 19px;
  padding: 0;
}

.profile-input-wrap .profile-emoji-toggle {
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
}

.profile-bio-wrap .profile-emoji-toggle {
  position: absolute;
  right: 9px;
  bottom: 9px;
}

.profile-emoji-toggle {
  background: transparent;
  color: #fff;
  border: none;
  border-radius: 0;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 28px;
  padding: 0;
  box-shadow: none;
}

.profile-emoji-toggle:hover {
  background: transparent;
  transform: scale(1.12);
}
/* NOIR – Emoji-Icons endgültig anpassen */

#profileDialog .profile-emoji-toggle {
  font-size: 34px !important;
  width: 42px !important;
  height: 42px !important;
  min-width: 42px !important;
  min-height: 42px !important;
  border: none !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: #fff !important;
  padding: 0 !important;
}

#profileDialog .profile-emoji-toggle:hover {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  transform: scale(1.12);
}
/* NOIR – Emoji-Picker Design */

#profileEmojiPicker {
  --background: #14131a;
  --border-color: #ffffff30;
  --button-active-background: #292431;
  --button-hover-background: #292431;
  --category-font-color: #ffffff;
  --input-border-color: #ffffff50;
  --input-font-color: #ffffff;
  --input-placeholder-color: #aaaaaa;
  --indicator-color: #ffffff;
  --outline-color: #ffffff;
  --preview-placeholder-color: #aaaaaa;

  width: 100%;
  max-width: 360px;
  height: 400px;
  margin: 15px auto;
  border: 1px solid #ffffff30;
  border-radius: 14px;
  overflow: hidden;
}

#profileEmojiPicker[hidden] {
  display: none !important;
}
/* NOIR – Emoji-Icons bleiben beim Hover an ihrer Position */

#profileDialog .profile-input-wrap .profile-emoji-toggle:hover {
  transform: translateY(-50%) scale(1.12) !important;
}

#profileDialog .profile-bio-wrap .profile-emoji-toggle:hover {
  transform: scale(1.12) !important;
}
/* NOIR – Emoji-Icons beim Hover fixieren */

#profileDialog .profile-input-wrap .profile-emoji-toggle,
#profileDialog .profile-input-wrap .profile-emoji-toggle:hover {
  top: 50% !important;
  right: 9px !important;
  transform: translateY(-50%) !important;
  transition: none !important;
}

#profileDialog .profile-bio-wrap .profile-emoji-toggle,
#profileDialog .profile-bio-wrap .profile-emoji-toggle:hover {
  right: 9px !important;
  bottom: 9px !important;
  transform: none !important;
  transition: none !important;
}
/* Zuletzt verwendete Emojis */
#recentEmojiSection {
  width: 100%;
  max-width: 360px;
  margin: 12px auto;
  padding: 10px;
  background: #14131a;
  border: 1px solid #ffffff30;
  border-radius: 12px;
}

#recentEmojiSection[hidden] {
  display: none !important;
}

.recent-emoji-title {
  color: #b58aff;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 9px;
}

#recentEmojiList {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

#recentEmojiList button {
  width: 38px;
  height: 38px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: #292431;
  color: white;
  font-size: 23px;
  cursor: pointer;
}

#recentEmojiList button:hover {
  background: #49365f;
  transform: scale(1.08);
}

/* =========================================
   NOIR 2.0 – VERFEINERTE CHARAKTERKARTEN
   ========================================= */

.character-grid {
  gap: 18px;
}

.character-card {
  position: relative;
  border: 1px solid rgba(181,138,255,.13);
  border-radius: 20px;
  background: linear-gradient(
    180deg,
    #1b1625 0%,
    #110e18 100%
  );
  box-shadow: 0 8px 25px rgba(0,0,0,.2);
  transition: transform .25s ease, border-color .25s ease,
              box-shadow .25s ease;
}

.character-card:hover {
  transform: translateY(-5px);
  border-color: rgba(181,138,255,.55);
  box-shadow: 0 12px 30px rgba(93,52,139,.2);
}

.character-image {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  background:
    linear-gradient(180deg,transparent 65%,rgba(9,7,15,.55)),
    radial-gradient(circle at center,#563078,#171020 75%);
}

.character-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
}

.character-image img {
  transition: transform .4s ease;
}

.character-card:hover .character-image img {
  transform: scale(1.04);
}

.character-info {
  padding: 14px;
}

.character-info h3 {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: .2px;
}

.character-category {
  display: inline-block;
  padding: 4px 9px;
  border: 1px solid rgba(181,138,255,.2);
  border-radius: 20px;
  background: rgba(181,138,255,.08);
  color: var(--purple-light);
  font-size: 9px;
  font-weight: 700;
}

.character-info p {
  color: #b7adc5;
}

@media (max-width: 600px) {
  .character-grid {
    gap: 11px;
  }

  .character-info {
    padding: 11px;
  }

  .character-info h3 {
    font-size: 15px;
  }
}
/* Like-Funktion auf Charakterkarten */
.character-info-header { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.character-info-header > div { min-width:0; }
.character-info-header .like-btn { flex:0 0 auto; display:flex; align-items:center; gap:5px; padding:7px 9px; border:1px solid rgba(255,255,255,.16); border-radius:20px; background:rgba(255,255,255,.05); color:#fff; cursor:pointer; }
.character-info-header .like-btn span { font-size:20px; line-height:1; }
.character-info-header .like-btn small { color:#fff; font-size:11px; }
.character-info-header .like-btn.active { color:#ff6b9d; border-color:rgba(255,107,157,.45); }
.character-info-header .like-btn.active small { color:#fff; }

/* =====================================
   NOIR CHAT PERSONA ICON
===================================== */

#chatView .chat-persona-icon {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: #1d1a25;
  color: #b58aff;
  font-size: 23px;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}

#chatView .chat-persona-icon:hover {
  background: #292137;
  border-color: #b58aff;
}

#chatView .chat-input-area textarea {
  flex: 1;
  min-width: 0;
}


/* =========================================
   GESCHICHTEN-BIBLIOTHEK
   ========================================= */
.story-library-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
}
.story-library-card {
  min-width: 0;
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}
.story-library-card h3 {
  margin: 0 0 10px;
  color: var(--purple-light);
}
.story-library-card p {
  color: var(--muted);
  overflow-wrap: anywhere;
}
.story-library-details {
  white-space: pre-wrap;
  font-size: 12px;
}
.story-library-card .danger-btn {
  margin-top: 8px;
}


/* Dialog zur Charakterauswahl für neue Chats */
#newChatDialog .dialog-content {
  width: min(92vw, 480px);
}
#newChatCharacterSelect {
  width: 100%;
  margin: 12px 0 18px;
  padding: 13px 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--text);
}


/* NOIR – fünf Bereiche der Chat-Einstellungen */
#chatSettingsDialog { width: min(96vw, 1040px); max-width: 1040px; }
#chatSettingsDialog .dialog-content { gap: 16px; }
.chat-settings-tabs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:7px; }
.chat-settings-tabs button { min-width:0; padding:10px 7px; border:1px solid var(--border); border-radius:11px; background:var(--surface); color:var(--muted); font-size:12px; }
.chat-settings-tabs button.active { border-color:var(--purple); background:rgba(181,138,255,.14); color:var(--purple-light); }
.chat-settings-panel { display:flex; flex-direction:column; gap:12px; padding:16px; border:1px solid var(--border); border-radius:15px; background:var(--surface); }
.chat-settings-panel[hidden] { display:none !important; }
.chat-settings-panel h3 { margin:0 0 4px; color:var(--purple-light); }
.chat-settings-panel .setting-group { display:flex; flex-direction:column; gap:8px; }
.chat-settings-panel input:not([type=checkbox]), .chat-settings-panel select, .chat-settings-panel textarea { width:100%; min-height:42px; padding:10px; border:1px solid var(--border); border-radius:10px; background:var(--surface-2); color:var(--text); }
.chat-settings-panel input[type=range] { padding:0; accent-color:var(--purple); }
.chat-settings-panel .setting-toggle { display:flex; align-items:center; gap:10px; padding:10px; border:1px solid var(--border); border-radius:10px; background:var(--surface-2); color:var(--text); }
.chat-settings-panel .setting-toggle input { width:18px; height:18px; accent-color:var(--purple); }
.chat-settings-panel button { min-height:40px; padding:10px 13px; border:1px solid var(--border); border-radius:10px; background:var(--surface-2); color:var(--purple-light); text-align:left; }
.settings-note { margin:0; color:var(--muted); font-size:12px; line-height:1.5; }
#chatView[data-bubble-style="rounded"] .message { border-radius:24px; }
#chatView[data-bubble-style="minimal"] .message { border-radius:8px; border-color:transparent; box-shadow:none; }
#chatView[data-chat-background="midnight"] .chat-messages { background:#080d18; }
#chatView[data-chat-background="plum"] .chat-messages { background:#1b1022; }
@media(max-width:700px) {
  #chatSettingsDialog { width:96vw; padding:14px; }
  .chat-settings-tabs { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .chat-settings-tabs button:last-child { grid-column:span 2; }
}

/* Adminbereich */
#adminSettings[hidden] { display:none !important; }
#adminSettings { margin-top:18px; padding-top:16px; border-top:1px solid var(--border); }
#adminSettings h3 { color:var(--purple-light); }
#adminSettings h4 { margin:18px 0 8px; }
.admin-character-list,.admin-user-row { display:flex; flex-direction:column; gap:8px; }
.admin-character-row { display:flex; align-items:center; flex-wrap:wrap; gap:8px; padding:10px; border:1px solid var(--border); border-radius:10px; }
.admin-character-row span { flex:1 1 180px; }
.admin-character-row button,#adminSettings button { padding:8px 12px; border:1px solid var(--border); border-radius:9px; background:var(--surface-2); color:var(--text); }
.admin-user-row { padding:12px 0; border-bottom:1px solid var(--border); }
.admin-user-row textarea { min-height:70px; }


/* NOIR Beziehungslevel im Chatkopf */
.relationship-progress { display:flex; align-items:center; gap:10px; padding:8px 14px 12px; background:var(--surface); border-bottom:1px solid var(--border); flex-wrap:wrap; }
.relationship-progress-track { flex:1 1 130px; height:7px; overflow:hidden; border-radius:99px; background:var(--surface-2); }
.relationship-progress-track span { display:block; width:0; height:100%; border-radius:99px; background:linear-gradient(90deg,#7d52b5,#c5a3ff); transition:width .25s ease; }
#relationshipProgressLabel { color:var(--muted); font-size:11px; }
#relationshipRewardsBtn { border:1px solid var(--border); border-radius:10px; padding:7px 10px; background:var(--surface-2); color:var(--purple-light); font-size:12px; }
.relationship-rewards-list { display:flex; flex-direction:column; gap:10px; max-height:55vh; overflow:auto; }
.relationship-reward-card { padding:14px; border:1px solid var(--border); border-radius:13px; background:var(--surface); }
.relationship-reward-card h3 { margin:0 0 7px; color:var(--purple-light); }
.relationship-reward-card p { margin:0 0 8px; }
.relationship-reward-card small { color:var(--muted); line-height:1.45; }

/* =========================================
   NOIR FULLSCREEN VIDEO FEED
   ========================================= */
#app:has(#homeView.active) { padding:0 0 calc(76px + env(safe-area-inset-bottom)); max-width:none; }
#app:has(#homeView.active) > .topbar { display:none; }
#homeView.noir-feed-view { position:fixed; inset:0 0 calc(67px + env(safe-area-inset-bottom)); padding:0; overflow:hidden; background:#09070f; }
.feed-topbar { position:absolute; z-index:5; top:0; left:0; right:0; height:68px; display:flex; align-items:center; justify-content:space-between; padding:env(safe-area-inset-top) 22px 0; background:linear-gradient(180deg,rgba(8,5,16,.68),transparent); }
.feed-topbar .logo { font-size:25px; }
.feed-top-actions { display:flex; gap:18px; }
.feed-top-actions button,.feed-mute { border:0; background:transparent; color:#fff; font-size:27px; }
.feed-tabs { position:absolute; z-index:5; top:75px; left:24px; display:flex; gap:28px; color:rgba(255,255,255,.7); font-size:15px; font-weight:700; }
.feed-tabs span.active { color:#fff; border-bottom:3px solid var(--purple); padding-bottom:9px; }
.community-feed { position:absolute; inset:0; overflow-y:auto; overscroll-behavior-y:contain; scroll-snap-type:y mandatory; }
.feed-post { position:relative; width:100%; height:100%; min-height:100%; scroll-snap-align:start; overflow:hidden; background:#17111f; }
.feed-video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; background:#17111f; }
.feed-gradient { position:absolute; inset:35% 0 0; pointer-events:none; background:linear-gradient(180deg,transparent 0%,rgba(0,0,0,.06) 38%,rgba(0,0,0,.78) 100%); }
.feed-mute { position:absolute; z-index:4; top:125px; right:20px; width:42px; height:42px; border-radius:50%; background:rgba(0,0,0,.22); font-size:17px; }
.feed-caption { position:absolute; z-index:3; left:22px; right:22px; bottom:145px; color:white; text-shadow:0 1px 5px #000; }
.feed-story-btn { position:absolute; z-index:4; left:50%; bottom:132px; transform:translateX(-50%); width:min(82%,430px); padding:14px 18px; border:1px solid rgba(181,138,255,.8); border-radius:28px; color:#fff; background:rgba(91,48,137,.32); backdrop-filter:blur(14px); font-weight:700; box-shadow:0 0 22px rgba(139,76,210,.16); }
.feed-bottom-row { position:absolute; z-index:4; left:20px; right:20px; bottom:20px; display:flex; align-items:center; justify-content:space-between; gap:12px; }
.feed-creator { display:flex; align-items:center; gap:10px; min-width:0; padding:0; border:0; background:transparent; color:white; text-align:left; }
.feed-avatar { width:48px; height:48px; flex:0 0 48px; display:grid; place-items:center; overflow:hidden; border:2px solid var(--purple); border-radius:50%; background:#261a35; color:white; }
.feed-avatar img { width:100%; height:100%; object-fit:cover; }
.feed-creator-text { display:flex; flex-direction:column; gap:2px; min-width:0; color:white; }
.feed-creator-text strong { color:#fff; font-size:15px; }
.feed-creator-text small { color:#fff; font-size:12px; }
.feed-actions { display:flex; align-items:center; gap:15px; }
.feed-actions button { display:flex; align-items:center; gap:3px; border:0; background:transparent; color:#fff; font-size:30px; text-shadow:0 1px 5px #000; }
.feed-actions small { color:#fff; font-size:10px; }
.feed-empty { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:center; align-items:center; padding:30px; text-align:center; color:white; background:radial-gradient(ellipse at center,rgba(102,57,150,.3),transparent 65%),#09070f; }
.feed-empty strong { font-size:23px; }
.feed-empty p { color:#ddd; }
.feed-empty button { padding:13px 22px; border:1px solid var(--purple); border-radius:24px; color:white; background:rgba(120,72,170,.35); }
.feed-dialog { background:#17121f; color:white; }
.feed-dialog label { display:block; margin:14px 0 6px; color:#ddd; }
.feed-dialog input,.feed-dialog select,.feed-dialog textarea { width:100%; padding:12px; border:1px solid var(--border); border-radius:12px; background:#0d0a14; color:white; }
.feed-dialog form button[type=submit] { margin-top:16px; padding:12px 18px; border:0; border-radius:14px; background:var(--purple-dark); color:white; }
.feed-comments-head { display:flex; justify-content:space-between; align-items:center; }
.feed-comment { padding:9px 0; border-bottom:1px solid var(--border); color:white; }
.feed-comment strong { color:var(--purple-light); }
.feed-no-comments { color:#aaa; }
#feedCommentForm { display:flex; gap:8px; align-items:center; margin-top:15px; }
#feedCommentForm button { margin:0!important; }
#app:has(#homeView.active) .bottom-nav { z-index:160; }
@media (min-width:700px) { #homeView.noir-feed-view { max-width:560px; left:50%; right:auto; width:min(100%,560px); transform:translateX(-50%); } }

.feed-profile-dialog { text-align:center; }
.feed-profile-avatar { width:82px;height:82px;margin:12px auto;border:2px solid var(--purple);border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:30px; }
.feed-profile-avatar img { width:100%;height:100%;object-fit:cover; }
.feed-profile-dialog h2 { color:#fff;margin:8px 0; }
.feed-profile-dialog p { color:#fff; }
.feed-profile-character { margin-top:18px;padding:14px;border:1px solid var(--border);border-radius:14px;color:#ddd; }


/* Benachrichtigungen im Chat-Bereich */
.chat-notifications {
  margin: 0 0 24px;
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(181,138,255,.10), rgba(20,19,26,.96));
}
.chat-notifications-heading {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin-bottom:12px;
}
.chat-notifications-heading h2 {
  margin:3px 0 0;
  color:var(--text);
  font-size:19px;
}
.notification-count {
  min-width:27px;
  height:27px;
  padding:0 8px;
  display:grid;
  place-items:center;
  border-radius:20px;
  background:var(--purple-dark);
  color:#fff;
  font-size:12px;
  font-weight:700;
}
.chat-notifications-list {
  display:grid;
  gap:10px;
  color:var(--muted);
  font-size:14px;
}
.chat-notification-item {
  display:flex;
  align-items:flex-start;
  gap:12px;
  padding:12px;
  border:1px solid var(--border);
  border-radius:13px;
  background:rgba(9,9,13,.58);
}
.chat-notification-icon {
  flex:0 0 30px;
  width:30px;
  height:30px;
  display:grid;
  place-items:center;
  border-radius:50%;
  background:rgba(181,138,255,.18);
  color:var(--purple-light);
}
.chat-notification-content { min-width:0; }
.chat-notification-content strong { display:block; color:var(--text); margin-bottom:4px; }
.chat-notification-content p { margin:0 0 7px; color:var(--text); white-space:pre-wrap; overflow-wrap:anywhere; }
.chat-notification-content time { color:var(--muted); font-size:11px; }

/* NOIR Chat-Übersicht */
.chat-hub-view { padding-top: 0; }
.chat-section-tabs {
  display:flex; align-items:stretch; gap:clamp(22px,5vw,42px);
  min-height:76px; margin:0 -16px 18px; padding:0 24px;
  border-bottom:1px solid var(--border);
  background:linear-gradient(110deg,rgba(181,138,255,.10),rgba(20,19,26,.96) 58%);
}
.chat-section-tab {
  position:relative; display:inline-flex; align-items:center; gap:10px;
  min-height:76px; padding:0 2px; border:0; background:transparent;
  color:var(--muted); font-size:clamp(18px,3vw,25px); font-weight:650; white-space:nowrap;
}
.chat-section-tab.active { color:var(--text); }
.chat-section-tab.active::after {
  position:absolute; right:0; bottom:-1px; left:0; height:4px;
  border-radius:8px 8px 0 0; background:var(--purple);
  box-shadow:0 0 16px rgba(181,138,255,.8); content:"";
}
.chat-tab-bell { color:var(--purple); font-size:23px; }
.chat-section-panel[hidden] { display:none !important; }
.chat-section-panel { min-width:0; }
.chat-section-panel > .primary-btn { margin:2px 0 14px; }
.chat-list { gap:12px; margin-top:8px; }
.chat-list-item {
  position:relative; display:block; min-height:96px; padding:0; overflow:hidden;
  border:1px solid rgba(181,138,255,.20); border-radius:20px;
  background:linear-gradient(110deg,rgba(23,20,33,.98),rgba(13,12,20,.98));
  touch-action:pan-y;
}
.chat-list-content { position:relative; z-index:1; width:100%; min-height:96px; background:inherit; transition:transform .22s ease; }
.chat-list-item.swiped .chat-list-content { transform:translateX(-164px); }
.chat-list-open { width:100%; min-height:96px; padding:12px 16px; gap:14px; }
.chat-list-avatar { width:66px; height:66px; border:2px solid var(--purple); box-shadow:0 0 12px rgba(181,138,255,.45); }
.chat-list-avatar img { width:100%; height:100%; object-fit:cover; border-radius:50%; }
.chat-list-details { flex:1; gap:7px; }
.chat-list-details strong { color:var(--text); font-size:17px; font-weight:700; }
.chat-list-details small { max-width:100%; font-size:14px; }
.chat-list-meta { display:flex; flex:0 0 auto; flex-direction:column; align-items:flex-end; justify-content:center; gap:10px; min-width:42px; color:var(--muted); font-size:13px; }
.chat-unread-dot { display:block; width:11px; height:11px; border-radius:50%; background:#ff3154; box-shadow:0 0 10px rgba(255,49,84,.55); }
.chat-unread-dot[hidden] { display:none; }
.chat-list-actions { position:absolute; z-index:0; top:0; right:0; bottom:0; display:flex; width:164px; gap:0; }
.chat-list-actions button { flex:1; min-width:0; border:0; color:white; font-size:12px; font-weight:650; }
.chat-action-pin { background:#6730a8; }
.chat-action-delete { background:#ed2345; }
.chat-notifications-list { margin-top:8px; }
@media(max-width:480px) {
  .chat-section-tabs { gap:22px; padding-inline:18px; }
  .chat-section-tab { font-size:18px; }
  .chat-list-open { gap:11px; padding-inline:11px; }
  .chat-list-avatar { width:58px; height:58px; }
  .chat-list-details strong { font-size:15px; }
  .chat-list-details small { font-size:12px; }
}


/* Chatansicht exakt an die freigegebene Vorschau angleichen */
body:has(#chatsView.active) .topbar { display:none !important; }
#chatsView.chat-hub-view {
  padding: 0 5% 28px !important;
  min-height: calc(100vh - 76px);
}
#chatsView .chat-section-tabs {
  margin: 0 -5.55vw 20px !important;
  padding: 0 5.55vw !important;
  min-height: 82px !important;
}
#chatsView .chat-section-tab { min-height:82px !important; }
#chatsView #chatPanel > .primary-btn,
#chatsView #newChatBtn { display:none !important; }
#chatsView .chat-list { margin-top: 20px !important; }
@media(max-width:700px) {
  body:has(#chatsView.active) .topbar { display:none !important; }
  #chatsView.chat-hub-view { padding:0 4% 24px !important; }
  #chatsView .chat-section-tabs {
    margin:0 -4.35vw 16px !important;
    padding:0 4.35vw !important;
    min-height:72px !important;
  }
  #chatsView .chat-section-tab { min-height:72px !important; }
}


/* =========================================
   NOIR DISCOVER – NEUES LAYOUT
   ========================================= */
#searchView.noir-discover-view{padding:18px 4.5% 35px}
.discover-brand{display:flex;align-items:center;margin:0 0 15px}
.discover-brand .logo{font-size:23px}
.discover-search-row{display:flex;align-items:center;gap:11px;width:100%;margin-bottom:13px}
.discover-search-row .searchbar{flex:1;max-width:none;margin:0;padding:0 16px;min-width:0}
.discover-search-row .searchbar input{padding:14px 0}
.discover-filter-button{flex-shrink:0;display:flex;align-items:center;gap:7px;min-height:48px;padding:0 16px;border:1px solid var(--border);border-radius:26px;background:linear-gradient(135deg,#21172e,#17111f);color:var(--purple-light);font-weight:700}
.discover-filter-button span{font-size:19px}
.discover-tags{display:flex;gap:9px;overflow-x:auto;padding:3px 1px 17px;scrollbar-width:none;overscroll-behavior-x:contain}
.discover-tags::-webkit-scrollbar{display:none}
.discover-tag{flex:0 0 auto;min-height:38px;padding:9px 15px;border:1px solid var(--border);border-radius:22px;background:#15111d;color:var(--muted);font-size:12px;font-weight:700;white-space:nowrap}
.discover-tag.active,.discover-tag:hover{background:linear-gradient(120deg,#8153b9,#57317e);border-color:#b58aff;color:#fff}
.discover-results-heading{display:flex;justify-content:space-between;align-items:center;margin:5px 0 14px;color:var(--text);font-weight:700}
.discover-results-heading small{color:var(--muted);font-weight:500}
.discover-filter-dialog{width:min(720px,calc(100% - 24px));max-width:720px;max-height:min(90dvh,900px);padding:0;border:1px solid rgba(181,138,255,.28);border-radius:22px;background:#100c18;color:var(--text);box-shadow:0 24px 90px #000b;overflow:hidden}
.discover-filter-dialog::backdrop{background:rgba(3,2,7,.78);backdrop-filter:blur(8px)}
.discover-filter-panel{max-height:min(90dvh,900px);overflow-y:auto;padding:22px 24px 18px}
.discover-filter-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.discover-filter-header h2{margin:2px 0 8px;font-size:30px}
.discover-filter-header .close{position:static;width:38px;height:38px;border:1px solid var(--border);border-radius:50%;background:#21182c;color:#fff;font-size:25px}
.filter-section{padding:16px 0;border-top:1px solid rgba(181,138,255,.13)}
.filter-section h3{margin:0 0 11px;font-size:15px;font-family:'DM Sans',sans-serif}
.filter-section-title{display:flex;align-items:center;justify-content:space-between;gap:10px}
.filter-section-title h3{margin:0}
.interest-edit{border:0;background:transparent;color:var(--purple-light);font-size:12px;font-weight:700}
.filter-hint{margin:7px 0 10px;color:var(--muted);font-size:11px}
.filter-chip-group{display:flex;flex-wrap:wrap;gap:8px}
.filter-chip{min-height:34px;padding:8px 12px;border:1px solid rgba(181,138,255,.2);border-radius:18px;background:#1a1424;color:#d9cbe9;font-size:12px}
.filter-chip.active{border-color:var(--purple);background:linear-gradient(135deg,#8052bd,#4d2b70);color:white;box-shadow:0 0 15px rgba(181,138,255,.13)}
.filter-chip-row{flex-wrap:nowrap}
.filter-chip-row .filter-chip{flex:1;padding-inline:8px;white-space:nowrap}
.event-character-list{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.event-character-list:empty{display:none}
.event-character{padding:6px 9px;border-radius:12px;background:#21182c;color:var(--muted);font-size:11px}
.discover-filter-actions{position:sticky;bottom:-18px;display:flex;gap:10px;padding:15px 0 4px;background:linear-gradient(0deg,#100c18 82%,rgba(16,12,24,.92));}
.filter-reset,.filter-apply{flex:1;min-height:45px;border-radius:13px;font-weight:800}
.filter-reset{border:1px solid var(--border);background:#1b1524;color:var(--purple-light)}
.filter-apply{border:1px solid #b58aff;background:linear-gradient(120deg,#a878e7,#7546ad);color:#fff}
@media(max-width:520px){#searchView.noir-discover-view{padding:12px 14px 28px}.discover-filter-panel{padding:17px 15px 14px}.discover-filter-dialog{width:calc(100% - 14px);max-height:92dvh}.discover-filter-panel{max-height:92dvh}.discover-tag{padding:9px 13px}.discover-search-row .searchbar input{font-size:13px}.discover-filter-button{padding:0 12px}}

/* NOIR creation workspace */
.noir-create-view{max-width:900px;margin:0 auto;padding:24px 18px 40px}.create-page-heading{text-align:center;margin:8px auto 24px}.create-page-heading h1{font-size:clamp(30px,5vw,42px);margin:4px 0}.create-page-heading>p:last-child{color:var(--muted);margin:6px 0}.create-mode-switch{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:5px;background:#171020;border:1px solid var(--border);border-radius:18px;margin:0 auto 22px;max-width:600px}.create-mode-button{border:1px solid transparent;border-radius:14px;background:transparent;padding:14px 10px;font-weight:700;color:var(--muted)}.create-mode-button.active{background:linear-gradient(110deg,#a84cff,#7934dc);color:#fff;box-shadow:0 0 22px #8f45df55}.creation-form{max-width:760px;margin:0 auto 28px;padding:clamp(14px,3vw,26px);border:1px solid #a95aff77;border-radius:22px;background:linear-gradient(145deg,#171020,#100c18);box-shadow:0 0 30px #8b3bd522}.creation-form[hidden]{display:none}.upload-options-row{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(150px,.9fr);gap:12px;margin-bottom:22px}.creation-upload-box{min-height:145px;border:1px dashed var(--purple);border-radius:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:15px;gap:7px;background:#1a1225;cursor:pointer}.creation-upload-box input,.creation-upload-wide input{display:none}.upload-symbol{font-size:28px;color:var(--purple)}.creation-upload-box small,.creation-hint{color:var(--muted);font-size:13px;line-height:1.5}.creation-toggles{border:1px solid var(--border);border-radius:13px;padding:12px;display:flex;flex-direction:column;justify-content:space-around;gap:12px}.creation-toggle{display:grid;grid-template-columns:1fr auto;align-items:center;gap:7px;font-size:14px;font-weight:600}.creation-toggle input{position:absolute;opacity:0;pointer-events:none}.creation-toggle i{width:43px;height:24px;border-radius:20px;background:#43364f;position:relative;grid-column:2;grid-row:1/3}.creation-toggle i:before{content:"";position:absolute;width:18px;height:18px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}.creation-toggle input:checked+i{background:#9848ef}.creation-toggle input:checked+i:before{transform:translateX(19px)}.creation-toggle small{color:var(--muted);font-weight:400}.creation-field{display:block;margin:0 0 19px;min-width:0}.creation-field>span{display:flex;justify-content:space-between;align-items:center;gap:10px;font-weight:700;font-size:14px;margin-bottom:8px}.creation-field b{color:#d4a5ff}.creation-field .counter{font-size:12px;font-weight:500;color:var(--muted);white-space:nowrap}.creation-field input:not([type=file]),.creation-field textarea,.creation-field select,.story-character-entry input,.story-character-entry textarea{width:100%;border:1px solid #9c67ce88;border-radius:13px;background:#1b1425;color:var(--text);padding:13px 15px}.creation-field textarea{min-height:105px;resize:vertical;line-height:1.55}.creation-field input::placeholder,.creation-field textarea::placeholder{color:#aa8acb}.creation-two-buttons{display:grid;grid-template-columns:1fr 1fr;gap:10px}.outline-btn,.creation-upload-wide{display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--purple);border-radius:13px;background:#1b1425;color:var(--purple-light);padding:12px;font-weight:700;cursor:pointer}.story-characters-list{display:grid;gap:10px;margin:10px 0}.story-character-entry{display:grid;grid-template-columns:1fr auto;gap:8px}.story-character-entry textarea{grid-column:1;min-height:75px}.story-character-entry button{grid-column:2;grid-row:1/3;border:1px solid var(--border);background:#28182f;border-radius:10px;padding:0 13px;color:#ff9bad}.creation-upload-wide{width:100%;min-height:48px}.creation-recommend-note{color:var(--purple-light);font-size:13px;padding:12px;border:1px solid var(--border);border-radius:12px;background:#1a1225}.creation-submit{width:100%;margin-top:8px;min-height:50px;border-radius:15px;font-weight:800}.html-style-toggle{padding:12px 0;border-block:1px solid var(--border);margin-bottom:18px}.creation-field .creation-hint{margin:0 0 10px}@media(max-width:520px){.noir-create-view{padding:16px 12px 30px}.upload-options-row{grid-template-columns:1fr}.creation-toggles{display:grid;grid-template-columns:1fr 1fr}.creation-form{border-radius:17px}.creation-field>span{font-size:13px}.creation-field .counter{font-size:11px}}

.language-setting select{width:100%;min-height:44px;padding:10px 12px;border:1px solid var(--border);border-radius:11px;background:var(--surface-2);color:var(--text);margin-top:8px}.language-setting .settings-note{margin-top:8px}


/* Profilbilder im Profil-Editor */
.profile-image-edit-grid {
  display: grid;
  grid-template-columns: 1fr 1.35fr;
  gap: 12px;
  margin: 14px 0 22px;
}
.profile-image-edit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface-2);
  text-align: center;
  cursor: pointer;
}
.profile-image-edit > span:first-child {
  font-weight: 700;
}
.profile-image-edit small {
  color: var(--muted);
  font-size: 11px;
}
.profile-image-edit input {
  width: 100%;
  max-width: 100%;
  color: var(--muted);
  font-size: 11px;
}
.profile-image-preview {
  width: 86px;
  height: 86px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 3px solid var(--purple);
  border-radius: 50%;
  background: var(--surface-3);
  color: var(--purple-light);
  font-size: 30px;
}
.profile-image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.profile-cover-preview {
  width: 100%;
  min-height: 86px;
  display: grid;
  place-items: center;
  padding: 8px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: linear-gradient(135deg,#38234f,#17111f);
  background-size: cover;
  background-position: center;
  color: #fff;
  font-size: 12px;
}
.profile-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}
@media (max-width: 420px) {
  .profile-image-edit-grid { grid-template-columns: 1fr; }
}

/* Sichtbare, eindeutige Bildauswahl im Profil-Editor */
.profile-image-edit { min-width:0; }
.profile-image-choose {
  width:100%;
  min-height:42px;
  padding:10px 12px;
  border:1px solid var(--purple);
  border-radius:11px;
  background:linear-gradient(120deg,#56327b,#352047);
  color:#fff;
  font-size:12px;
  font-weight:700;
}
.profile-image-edit input[type="file"][hidden] { display:none !important; }
.profile-image-edit small { overflow-wrap:anywhere; text-align:center; }
.profile-image-preview img { width:100%; height:100%; object-fit:cover; }
.feed-top-actions { margin-left:auto; justify-content:flex-end; align-items:center; gap:12px; }
.feed-top-actions button {
  width:40px;
  height:40px;
  display:grid;
  place-items:center;
  border:1px solid rgba(255,255,255,.16);
  border-radius:50%;
  background:rgba(15,10,22,.55);
  color:#fff;
  font-size:22px;
  backdrop-filter:blur(10px);
}

/* Admin: Event-Ankündigungen an alle Nutzer */
.admin-event-announcement {
  display:flex;
  flex-direction:column;
  gap:10px;
  margin:18px 0 24px;
  padding:16px;
  border:1px solid rgba(181,138,255,.35);
  border-radius:16px;
  background:linear-gradient(145deg,#1d1429,#120e19);
}
.admin-event-announcement h4 { margin:0; color:var(--purple-light); }
.admin-event-announcement p { margin:0; }
.admin-event-announcement textarea {
  width:100%;
  min-height:110px;
  padding:12px;
  border:1px solid var(--border);
  border-radius:11px;
  background:var(--surface);
  color:var(--text);
  resize:vertical;
}
.admin-event-announcement button { align-self:flex-start; }


/* Benachrichtigungen: ungelesen, Aktionen und roter Hinweis */
.notification-count.has-unread {
  min-width: 10px; width: 10px; height: 10px; padding: 0;
  overflow: hidden; border-radius: 50%; background: #ef4444;
  color: transparent; font-size: 0; box-shadow: 0 0 0 3px rgba(239,68,68,.16);
}
.notification-toolbar { display:flex; justify-content:flex-end; margin-bottom:4px; }
.notification-item-actions { display:flex; flex-direction:column; align-items:flex-end; gap:7px; margin-left:auto; }
.notification-action {
  border:1px solid var(--border); border-radius:9px; padding:7px 10px;
  background:rgba(181,138,255,.10); color:var(--text); font-size:12px; cursor:pointer;
}
.notification-action:disabled { opacity:.45; cursor:default; }
.notification-action.danger { color:#ff9a9a; }
.chat-notification-item.is-unread {
  border-color:rgba(181,138,255,.55); background:rgba(181,138,255,.09);
}

/* Verstecke den Benachrichtigungspunkt zuverlässig, wenn keine ungelesenen Nachrichten vorliegen. */
.notification-count[hidden] {
  display: none !important;
}
.notification-count:not(.has-unread) {
  display: none !important;
}
