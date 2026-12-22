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

  if (!authorization || !authorization.toLowerCase().startsWith("bearer ")) {
    return jsonResponse({ error: "Sign-in required" }, 401);
  }
  if (!supabaseUrl || !supabaseAnonKey || !deepLKey) {
    return jsonResponse({ error: "Translation service is not configured" }, 503);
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
  if (!deepLResponse.ok) {
    console.error("DeepL API error:", deepLResponse.status, result);
    return jsonResponse({ error: "Translation provider rejected the request" }, 502);
  }

  const translations = Array.isArray(result.translations)
    ? result.translations.map((item: { text?: string }) => String(item.text || ""))
    : [];
  if (translations.length !== texts.length) {
    return jsonResponse({ error: "Incomplete translation response" }, 502);
  }

  return jsonResponse({ translations });
});
