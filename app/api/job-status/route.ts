import { NextRequest, NextResponse } from "next/server";
import { getJobStatus } from "@/lib/higgsfield";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");
    const apiKey = searchParams.get("apiKey");

    if (!jobId) return NextResponse.json({ error: "jobId required" }, { status: 400 });
    if (!apiKey) return NextResponse.json({ error: "apiKey required" }, { status: 400 });

    const result = await getJobStatus(jobId, apiKey);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
