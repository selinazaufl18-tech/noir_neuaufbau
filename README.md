# NOIR AI – Veröffentlichung

## Web-App (GitHub Pages)
Die Oberfläche wird über GitHub Pages veröffentlicht. Die Supabase Edge Function wird **nicht** von GitHub Pages bereitgestellt und muss separat in Supabase deployed werden.

## KI-Verbindung (Groq)

Die Funktion liegt unter `supabase/functions/noir-chat/index.ts`.

1. In Supabase das Projekt `noir-ai` öffnen.
2. Unter **Project Settings → Edge Functions → Secrets** das Secret `GROQ_API_KEY` mit dem eigenen Groq API-Key anlegen.
3. Optional `GROQ_MODEL` setzen, falls ein anderes bei Groq verfügbares Chat-Modell verwendet werden soll. Standard: `llama-3.3-70b-versatile`.
4. Supabase CLI installieren/anmelden und im Projektordner ausführen:
   ```bash
   supabase link --project-ref ywkurhuuhgvguvfgkvac
   supabase functions deploy noir-chat
   ```
5. In Supabase unter **Edge Functions → noir-chat → Logs** kontrollieren, ob Requests erfolgreich ankommen.

**Sicherheit:** Den Groq API-Key niemals in `app.js`, `index.html`, GitHub oder im Browser speichern. Er gehört ausschließlich in Supabase Secrets. Die Funktion verlangt weiterhin einen angemeldeten Supabase-Benutzer (`verify_jwt = true`).

## Vor öffentlichem Start prüfen
- Anmeldung/Registrierung und Passwort-Reset
- Groq-Antworten über `noir-chat`
- Supabase Tabellen und RLS-Policies für `characters`, `chats`, `messages` und `profiles`
- Storage-Bucket `noir-characters` und Upload-Regeln
- PWA Installation, Icons und Service-Worker-Update
- Datenschutz, Nutzungsbedingungen und Impressum für den öffentlichen Betrieb
