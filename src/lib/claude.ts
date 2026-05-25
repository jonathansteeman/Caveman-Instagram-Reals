import Anthropic from "@anthropic-ai/sdk";
import { CAVE_PROMPTS, caveman } from "./caveman";
import type { AnalyzeScriptResponse } from "./types";

export async function analyzeScript(
  script: string,
  apiKey: string,
  useCaveman = true,
  model = "claude-sonnet-4-6"
): Promise<AnalyzeScriptResponse> {
  // dangerouslyAllowBrowser: user supplies their own key stored in localStorage
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const systemPrompt = CAVE_PROMPTS.scriptAnalyzer(useCaveman);
  const userContent = useCaveman
    ? `SCRIPT:\n${caveman(script, "lite")}`
    : `Here is the Instagram Reels script to analyze:\n\n${script}`;

  const msg = await client.messages.create({
    model,
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: userContent }],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "";

  // Extract JSON — Claude might wrap in markdown fences
  const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/) ?? [null, raw];
  const jsonStr = (jsonMatch[1] ?? raw).trim();

  let parsed: { title: string; scenes: AnalyzeScriptResponse["scenes"] };
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new Error(`Claude returned invalid JSON: ${raw.slice(0, 200)}`);
  }

  return {
    title: parsed.title,
    scenes: parsed.scenes.map((s, i) => ({
      index: i,
      title: s.title,
      scriptLine: s.scriptLine,
      visualPrompt: s.visualPrompt,
      duration: s.duration ?? 5,
      aspectRatio: "9:16",
      model: s.model ?? "seedance_2_0",
      tokensUsed: Math.ceil((msg.usage.input_tokens + msg.usage.output_tokens) / parsed.scenes.length),
    })),
    tokensUsed: msg.usage.input_tokens + msg.usage.output_tokens,
    compressed: useCaveman,
  };
}
