// Caveman compression — why use many token when few do trick
// Inspired by https://github.com/JuliusBrussee/caveman

export type CaveLevel = "lite" | "full" | "ultra";

const FILLER = [
  /\bof course\b/gi,
  /\bcertainly\b/gi,
  /\babsolutely\b/gi,
  /\bgreat question\b/gi,
  /\bI'd be happy to\b/gi,
  /\bI'll help you\b/gi,
  /\bsure thing\b/gi,
  /\bno problem\b/gi,
  /\bfeel free to\b/gi,
  /\bplease note that\b/gi,
  /\bit's worth noting\b/gi,
  /\bin order to\b/gi,
  /\bthe following\b/gi,
  /\bas you can see\b/gi,
  /\bHere is\b/gi,
  /\bHere are\b/gi,
  /\bI will\b/gi,
  /\bI am going to\b/gi,
];

const COMPRESSIONS: Record<string, string> = {
  "you should": "use",
  "you need to": "need",
  "you can": "can",
  "in order to": "to",
  "as well as": "and",
  "in addition to": "plus",
  "due to the fact that": "because",
  "at this point in time": "now",
  "in the event that": "if",
  "for the purpose of": "for",
  "with regard to": "re:",
  "in terms of": "re:",
  "take into account": "consider",
  "make sure that": "ensure",
  "the fact that": "",
  "a number of": "several",
  "a lot of": "many",
};

export function caveman(text: string, level: CaveLevel = "full"): string {
  if (level === "lite") {
    return FILLER.reduce((t, rx) => t.replace(rx, ""), text).trim();
  }

  let out = text;
  FILLER.forEach((rx) => { out = out.replace(rx, ""); });
  Object.entries(COMPRESSIONS).forEach(([from, to]) => {
    out = out.replace(new RegExp(`\\b${from}\\b`, "gi"), to);
  });

  if (level === "ultra") {
    // Remove all pleasantries, keep only technical content
    out = out
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .join("\n");
  }

  return out.replace(/\s{2,}/g, " ").trim();
}

// System prompt templates — ultra-compressed for each task
export const CAVE_PROMPTS = {
  scriptAnalyzer: (caveman: boolean) => caveman
    ? `You=scene-parser. Input=Instagram Reel script. Output=JSON only, no prose.
Rules:
- Split script into 3-6 cinematic scenes
- Each scene: short, punchy visual prompt optimized for AI video gen
- Aspect: 9:16 vertical, duration 4-8s each
- Keep brand/product prominent
- JSON schema: {"title":"string","scenes":[{"index":0,"title":"string","scriptLine":"string","visualPrompt":"string","duration":5,"model":"seedance_2_0"}]}`
    : `You are a professional Instagram Reels director and AI video prompt engineer.

Analyze the provided script and break it into cinematic scenes for AI video generation.

Rules:
- Split into 3-6 scenes (each 4-8 seconds)
- Aspect ratio: 9:16 vertical (Instagram Reels)
- Write detailed, cinematic visual prompts optimized for AI video models
- Keep subjects, products, and key visual elements prominent
- Prompts should describe: subject, action, camera angle, lighting, mood

Respond ONLY with valid JSON matching this schema:
{"title":"string","scenes":[{"index":0,"title":"string","scriptLine":"string","visualPrompt":"string","duration":5,"model":"seedance_2_0"}]}`,

  modelSelector: `Pick best Higgsfield model for scene. Models: seedance_2_0 (reference/identity), cinematic_studio_3_0 (cinema-grade), kling3_0 (multi-shot/audio), marketing_studio_video (ads/product). Reply: model_id only.`,
};

export function countTokensEstimate(text: string): number {
  // ~4 chars per token approximation
  return Math.ceil(text.length / 4);
}

export function tokenSavings(original: string, compressed: string): { saved: number; pct: number } {
  const orig = countTokensEstimate(original);
  const comp = countTokensEstimate(compressed);
  return {
    saved: orig - comp,
    pct: Math.round(((orig - comp) / orig) * 100),
  };
}
