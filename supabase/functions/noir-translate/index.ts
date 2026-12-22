// NOIR AI - DeepL UI translation proxy
// The DeepL key is stored only as a Supabase Edge Function secret.
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://selinazaufl18-tech.github.io",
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
  if (request.method === "OPTIONS") {
    const origin = request.headers.get("origin");
    if (origin && origin !== "https://selinazaufl18-tech.github.io") {
      return new Response("Origin not allowed", { status: 403 });
    }
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  const origin = request.headers.get("origin");
  if (origin && origin !== "https://selinazaufl18-tech.github.io") {
    return jsonResponse({ error: "Origin not allowed" }, 403);
  }

  const authorization = request.headers.get("authorization");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const deepLKey = Deno.env.get("DEEPL_API_KEY");
  const groqKey = Deno.env.get("GROQ_API_KEY");

  if (!authorization || !authorization.toLowerCase().startsWith("bearer ")) {
    return jsonResponse({ error: "Sign-in required" }, 401);
  }
  if (!supabaseUrl || !supabaseAnonKey || (!deepLKey && !groqKey)) {
    return jsonResponse({ error: "Translation service is not configured. Add DEEPL_API_KEY or GROQ_API_KEY to Supabase Secrets." }, 503);
  }

  // Verify that the caller has a valid signed-in Supabase session.
  const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: supabaseAnonKey, Authorization: authorization }
  });
  if (!userResponse.ok) return jsonResponse({ error: "Invalid session" }, 401);

  let body: { texts?: unknown; target_lang?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400);
  }

  const targetLang = String(body.target_lang || "").toUpperCase();
  if (!allowedLanguages.has(targetLang) || targetLang === "DE") {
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

  // DeepL bleibt bevorzugt. Wenn kein DeepL-Key gesetzt ist, nutzt NOIR
  // denselben Groq-Schlüssel wie die Chat-KI als Übersetzungs-Fallback.
  if (deepLKey) {
    const endpoint = deepLKey.trim().endsWith(":fx")
      ? "https://api-free.deepl.com/v2/translate"
      : "https://api.deepl.com/v2/translate";

    const deepLResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `DeepL-Auth-Key ${deepLKey.trim()}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: texts, target_lang: targetLang })
    });

    const result = await deepLResponse.json().catch(() => ({}));
    if (deepLResponse.ok && Array.isArray(result.translations)) {
      translations = result.translations.map((item: { text?: string }) => String(item.text || ""));
    } else {
      console.error("DeepL API error:", deepLResponse.status, result);
      if (!groqKey) return jsonResponse({ error: "DeepL rejected the translation request. Check DEEPL_API_KEY." }, 502);
    }
  }

  if (translations.length !== texts.length && groqKey) {
    const languageNames: Record<string, string> = {
      EN: "English", ES: "Spanish", FR: "French", IT: "Italian",
      TR: "Turkish", PL: "Polish", PT: "Portuguese", RU: "Russian"
    };
    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
            content: `Translate every item faithfully into ${languageNames[targetLang] || targetLang}. Return ONLY valid JSON in the exact shape {"translations":["..."]}. Keep the same number and order of items. Preserve placeholders, HTML entities, emojis, names, and formatting tokens. Do not summarize or omit anything.`
          },
          { role: "user", content: JSON.stringify({ texts }) }
        ]
      })
    });
    const groqResult = await groqResponse.json().catch(() => ({}));
    if (!groqResponse.ok) {
      console.error("Groq translation fallback error:", groqResponse.status, groqResult);
      return jsonResponse({ error: "Groq translation fallback failed. Check GROQ_API_KEY and GROQ_MODEL." }, 502);
    }
    const content = groqResult.choices?.[0]?.message?.content;
    try {
      const parsed = JSON.parse(String(content || ""));
      if (Array.isArray(parsed.translations)) translations = parsed.translations.map((value: unknown) => String(value ?? ""));
    } catch (error) {
      console.error("Groq returned invalid translation JSON:", error);
    }
  }

  if (translations.length !== texts.length) {
    return jsonResponse({ error: "Incomplete translation response" }, 502);
  }

  return jsonResponse({ translations });
});
