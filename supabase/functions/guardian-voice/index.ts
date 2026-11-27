import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

/**
 * guardian-voice
 *
 * Reads a stored Guardian verdict aloud with ElevenLabs.
 * It only accepts a check ID and builds the narration server-side from the saved row,
 * so it can't be abused as a free general-purpose text-to-speech proxy.
 *
 * Required secret: ELEVENLABS_API_KEY
 * Optional: ELEVENLABS_VOICE_ID
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DEFAULT_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // George

interface Reason {
  severity: string;
  title: string;
  detail: string;
  points: number;
}

interface StoredCheck {
  mint_address: string;
  token_name: string | null;
  token_symbol: string | null;
  score: number;
  verdict: string;
  reasons: Reason[];
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function buildNarration(check: StoredCheck): string {
  const name =
    check.token_symbol || check.token_name || `the token ending in ${check.mint_address.slice(-4)}`;
  const reasons = Array.isArray(check.reasons) ? check.reasons : [];
  const threats = reasons
    .filter((r) => r.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, 3);
  const defenses = reasons.filter((r) => r.severity === "good").slice(0, 2);

  let text = `Guardian report for ${name}. Danger score: ${check.score} out of 100. Verdict: ${check.verdict}. `;
  text += threats.length
    ? `Main threats. ${threats.map((r) => `${r.title}. ${r.detail}`).join(" ")} `
    : "No major threats were found. ";
  if (defenses.length) {
    text += `Defenses holding: ${defenses.map((r) => r.title).join(", and ")}. `;
  }
  text += "Remember, this is an educational tool, not financial advice.";
  return text.slice(0, 1400);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("ELEVENLABS_API_KEY");
    if (!apiKey) return json({ error: "ELEVENLABS_API_KEY is not configured on the server." }, 500);

    const body = await req.json().catch(() => ({}));
    const checkId = String(body?.checkId ?? "");
    if (!UUID_PATTERN.test(checkId)) return json({ error: "A valid check ID is required." }, 400);

    // Public data -> anon key is enough (least privilege).
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      auth: { persistSession: false },
    });

    const { data: check, error } = await supabase
      .from("guardian_checks")
      .select("mint_address, token_name, token_symbol, score, verdict, reasons")
      .eq("id", checkId)
      .maybeSingle();

    if (error) return json({ error: error.message }, 500);
    if (!check) return json({ error: "Check not found." }, 404);

    const voiceId = Deno.env.get("ELEVENLABS_VOICE_ID") || DEFAULT_VOICE_ID;
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          text: buildNarration(check as StoredCheck),
          model_id: "eleven_turbo_v2_5",
          voice_settings: { stability: 0.55, similarity_boost: 0.75 },
        }),
      },
    );

    if (!response.ok) {
      return json({ error: `Voice service error: ${response.status}` }, 502);
    }

    const audio = await response.arrayBuffer();
    return new Response(audio, {
      headers: { ...corsHeaders, "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=3600" },
    });
  } catch (error) {
    return json({ error: (error as Error).message }, 500);
  }
});
