import { NextRequest, NextResponse } from "next/server";
import { generateVideo } from "@/lib/higgsfield";

export async function POST(req: NextRequest) {
  try {
    const { prompt, model, duration, apiKey } = await req.json();

    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }
    if (!apiKey?.trim()) {
      return NextResponse.json({ error: "Higgsfield API key is required" }, { status: 400 });
    }

    const result = await generateVideo(
      { model: model ?? "seedance_2_0", prompt, aspect_ratio: "9:16", duration: duration ?? 5 },
      apiKey
    );
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
