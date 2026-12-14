import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "POST required" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Sign-in required" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return new Response(JSON.stringify({ error: "Invalid session" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { task, input } = await req.json();
    const allowed = ["prospect_research", "outreach_draft", "creator_match", "campaign_brief"];
    if (!allowed.includes(task)) return new Response(JSON.stringify({ error: "Unsupported task" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const apiKey = Deno.env.get("AI_API_KEY");
    if (!apiKey) return new Response(JSON.stringify({ error: "AI_API_KEY secret is not configured in Supabase." }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const baseUrl = (Deno.env.get("AI_BASE_URL") || "https://api.openai.com/v1").replace(/\/$/, "");
    const model = Deno.env.get("AI_MODEL") || "gpt-4o-mini";
    const system = "You are an assistant for an influencer marketing agency. Only use facts provided in the input. Never invent company facts, contact details, follower counts, or performance metrics. Clearly label assumptions and estimates. Do not claim to have browsed a website unless its contents were supplied. For outreach, draft respectful, personalized business communication and do not send it. Return concise useful output.";
    const response = await fetch(baseUrl + "/chat/completions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0.3, messages: [
        { role: "system", content: system },
        { role: "user", content: "Task: " + task + "\nInput: " + JSON.stringify(input ?? {}) }
      ] })
    });
    const payload = await response.json();
    if (!response.ok) return new Response(JSON.stringify({ error: payload?.error?.message || "AI provider request failed" }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ task, result: payload?.choices?.[0]?.message?.content ?? payload }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
