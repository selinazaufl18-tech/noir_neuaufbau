// NOIR AI - sichere Übersetzungsfunktion (nur bei direktem Aufruf)
// Die Funktion wird nicht automatisch von der App gestartet.
// API-Schlüssel bleiben ausschließlich in den Supabase Edge Function Secrets.

const APP_ORIGIN = "https://selinazaufl18-tech.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": APP_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

const allowedLanguages = new Set(["DE", "EN", "ES", "FR", "IT", "TR", "PL", "PT", "RU"]);

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" }
  });
}

Deno.serve(async (request: Request) => {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== APP_ORIGIN) {
      return jsonResponse({ error: "Origin not allowed" }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response("ok", { status: 200, headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const authorization = request.headers.get("authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const deepLKey = Deno.env.get("DEEPL_API_KEY")?.trim();
    const groqKey = Deno.env.get("GROQ_API_KEY")?.trim();

    if (!authorization || !authorization.toLowerCase().startsWith("bearer ")) {
      return jsonResponse({ error: "Sign-in required" }, 401);
    }
    if (!supabaseUrl || !supabaseAnonKey || (!deepLKey && !groqKey)) {
      return jsonResponse({ error: "Translation service is not configured. Add DEEPL_API_KEY or GROQ_API_KEY to Supabase Secrets." }, 503);
    }

    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseAnonKey, Authorization: authorization },
      signal: AbortSignal.timeout(10000)
    }).catch(() => null);

    if (!userResponse?.ok) {
      return jsonResponse({ error: "Invalid session or authentication service unavailable" }, 401);
    }

    let body: { texts?: unknown; target_lang?: unknown };
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON" }, 400);
    }

    const targetLang = String(body.target_lang || "").toUpperCase();
    if (!allowedLanguages.has(targetLang)) {
      return jsonResponse({ error: "Unsupported target language" }, 400);
    }
    if (!Array.isArray(body.texts) || body.texts.length < 1 || body.texts.length > 30) {
      return jsonResponse({ error: "Send between 1 and 30 text items" }, 400);
    }

    const texts = body.texts.map((value) => String(value ?? ""));
    const totalCharacters = texts.reduce((sum, value) => sum + value.length, 0);
    if (texts.some((value) => !value.trim() || value.length > 1200) || totalCharacters > 16000) {
      return jsonResponse({ error: "Text limit exceeded" }, 413);
    }

    let translations: string[] = [];

    if (deepLKey) {
      const endpoint = deepLKey.endsWith(":fx")
        ? "https://api-free.deepl.com/v2/translate"
        : "https://api.deepl.com/v2/translate";

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Authorization": `DeepL-Auth-Key ${deepLKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ text: texts, target_lang: targetLang }),
          signal: AbortSignal.timeout(20000)
        });

        const result = await response.json().catch(() => ({}));
        if (response.ok && Array.isArray(result.translations)) {
          translations = result.translations.map((item: { text?: string }) => String(item?.text || ""));
        } else {
          console.error("DeepL API error:", response.status, result);
        }
      } catch (error) {
        console.error("DeepL request failed:", error);
      }
    }

    // Fallback nur bei fehlender oder unvollständiger DeepL-Antwort.
    if (translations.length !== texts.length && groqKey) {
      const languageNames: Record<string, string> = {
        DE: "German", EN: "English", ES: "Spanish", FR: "French", IT: "Italian",
        TR: "Turkish", PL: "Polish", PT: "Portuguese", RU: "Russian"
      };

      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${groqKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: Deno.env.get("GROQ_MODEL") || "llama-3.3-70b-versatile",
            temperature: 0.1,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: `Translate every item faithfully into ${languageNames[targetLang]}. Return ONLY valid JSON in the exact shape {"translations":["..."]}. Keep the same number and order of items. Preserve placeholders, HTML entities, emojis, names, and formatting tokens. Do not summarize or omit anything.`
              },
              { role: "user", content: JSON.stringify({ texts }) }
            ]
          }),
          signal: AbortSignal.timeout(25000)
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          console.error("Groq translation fallback error:", response.status, result);
          return jsonResponse({ error: "Groq translation fallback failed. Check GROQ_API_KEY and GROQ_MODEL." }, 502);
        }

        const content = result.choices?.[0]?.message?.content;
        const parsed = JSON.parse(String(content || ""));
        if (Array.isArray(parsed.translations)) {
          translations = parsed.translations.map((value: unknown) => String(value ?? ""));
        }
      } catch (error) {
        console.error("Groq translation request failed:", error);
      }
    }

    if (translations.length !== texts.length || translations.some((value) => !value.trim())) {
      return jsonResponse({ error: "Incomplete translation response" }, 502);
    }

    return jsonResponse({ translations });
  } catch (error) {
    console.error("NOIR translation function error:", error);
    return jsonResponse({ error: "Translation service temporarily unavailable" }, 500);
  }
});
