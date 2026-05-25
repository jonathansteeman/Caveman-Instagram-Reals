import { NextRequest, NextResponse } from "next/server";
import { analyzeScript } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const { script, apiKey, useCaveman, model } = await req.json();

    if (!script?.trim()) {
      return NextResponse.json({ error: "Script is required" }, { status: 400 });
    }
    if (!apiKey?.trim()) {
      return NextResponse.json({ error: "Anthropic API key is required" }, { status: 400 });
    }

    const result = await analyzeScript(script, apiKey, useCaveman ?? true, model);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
