// Deploy: supabase functions deploy story-assistant
// Configure secrets: supabase secrets set GEMINI_API_KEY=... 
// Nunca coloque a chave da IA no frontend.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return new Response("Unauthorized", { status: 401 });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } }
  );
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return new Response("Unauthorized", { status: 401 });

  const { prompt, worldContext, storyContext } = await req.json();
  if (typeof prompt !== "string" || prompt.trim().length < 2 || prompt.length > 4000) {
    return new Response("Invalid prompt", { status: 400 });
  }

  // Modelo/provedor intencionalmente configurável. Confirme os termos de privacidade
  // e os limites/custos do provedor antes de ativar para usuários reais.
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return Response.json({ error: "AI_NOT_CONFIGURED" }, { status: 503 });

  const system = `Você é o parceiro criativo do Storyverse. Ajude o autor sem tomar o controle da obra.
Respeite as regras e os fatos fornecidos. Não contradiga o cânone. Se faltar contexto, faça perguntas.
Universo: ${String(worldContext || "").slice(0, 5000)}
História: ${String(storyContext || "").slice(0, 5000)}`;
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, maxOutputTokens: 900 } })
    }
  );
  if (!response.ok) return new Response("AI provider error", { status: 502 });
  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.map((p: {text?: string}) => p.text || "").join("") || "";
  return Response.json({ text });
});
