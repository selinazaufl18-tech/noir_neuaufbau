// NOIR AI - Supabase Edge Function
// Required secret: GROQ_API_KEY
// Optional secret: GROQ_MODEL (defaults to llama-3.3-70b-versatile)
// Deploy with: supabase functions deploy noir-chat

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  // Jede KI-Anfrage benötigt eine gültige Supabase-Anmeldung.
  const authorization = request.headers.get("Authorization") || "";
  const accessToken = authorization.replace(/^Bearer\s+/i, "").trim();
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");

  if (!accessToken || !supabaseUrl || !supabaseAnonKey) {
    return jsonResponse(401, { error: "Bitte melde dich an, um NOIR AI zu verwenden." });
  }

  try {
    const authCheck = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        "apikey": supabaseAnonKey,
        "Authorization": `Bearer ${accessToken}`
      }
    });
    if (!authCheck.ok) {
      return jsonResponse(401, { error: "Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an." });
    }
  } catch (error) {
    console.error("NOIR Auth-Prüfung fehlgeschlagen:", error);
    return jsonResponse(503, { error: "Die Anmeldung konnte gerade nicht geprüft werden. Bitte versuche es erneut." });
  }

  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) {
    console.error("NOIR: GROQ_API_KEY secret is missing.");
    return jsonResponse(500, { error: "Die KI ist noch nicht konfiguriert. Bitte GROQ_API_KEY in Supabase hinterlegen." });
  }

  let payload: { messages?: unknown; temperature?: unknown };
  try {
    payload = await request.json();
  } catch {
    return jsonResponse(400, { error: "Ungültiger JSON-Request." });
  }

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    return jsonResponse(400, { error: "Es wurden keine Chat-Nachrichten übergeben." });
  }

  const messages = payload.messages.slice(-40).map((message: any) => {
    const role = message?.role;
    const content = typeof message?.content === "string" ? message.content : "";
    if (!["system", "user", "assistant"].includes(role) || !content.trim()) {
      return null;
    }
    return { role, content: content.slice(0, 18000) };
  }).filter(Boolean);

  if (!messages.length || !messages.some((message: any) => message.role === "user")) {
    return jsonResponse(400, { error: "Der Chat enthält keine gültige User-Nachricht." });
  }

  const rawTemperature = Number(payload.temperature ?? 0.85);
  const temperature = Number.isFinite(rawTemperature)
    ? Math.max(0, Math.min(1, rawTemperature))
    : 0.85;

  const model = Deno.env.get("GROQ_MODEL") || "llama-3.3-70b-versatile";

  try {
    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: 1200
      }),
      signal: AbortSignal.timeout(60000)
    });

    const result = await groqResponse.json().catch(() => ({}));

    if (!groqResponse.ok) {
      console.error("NOIR Groq API error:", groqResponse.status, result);
      const providerMessage = result?.error?.message || "Der KI-Anbieter hat die Anfrage abgelehnt.";
      return jsonResponse(502, { error: providerMessage });
    }

    const answer = result?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      console.error("NOIR Groq returned no answer:", result);
      return jsonResponse(502, { error: "Die KI hat eine leere Antwort geliefert." });
    }

    return jsonResponse(200, { answer: answer.trim() });
  } catch (error) {
    console.error("NOIR Groq request failed:", error);
    return jsonResponse(502, { error: "Der KI-Dienst ist momentan nicht erreichbar. Bitte versuche es erneut." });
  }
});
