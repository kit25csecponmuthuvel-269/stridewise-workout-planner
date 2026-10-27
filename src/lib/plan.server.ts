import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export type PlanInput = {
  goal: string;
  level: string;
  days: number;
  minutes: number;
  equipment: string;
  notes: string;
};

export async function generatePlan(input: PlanInput): Promise<string> {
  const apiKey = process.env['LOVABLE_API_KEY'];
  if (!apiKey) throw new Error("AI is not configured.");
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    instructions:
      "You are an expert certified strength & conditioning coach. Write a clear weekly workout plan in Markdown. Use a short intro, then one '## Day N — Focus' section per training day with a table (Exercise | Sets | Reps | Rest). Include warm-up and cool-down lines, then a '## Tips' section with 3-5 bullets on progression, recovery and nutrition. Keep it practical and safe.",
    prompt: `Goal: ${input.goal}\nFitness level: ${input.level}\nTraining days per week: ${input.days}\nMinutes per session: ${input.minutes}\nEquipment: ${input.equipment}\nNotes/injuries: ${input.notes || "none"}`,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  return await result.text;
}
