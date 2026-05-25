import type { HiggsfieldJob, JobStatusResponse } from "./types";

const BASE = "https://api.higgsfield.ai";

export interface VideoGenParams {
  model: string;
  prompt: string;
  aspect_ratio?: string;
  duration?: number;
  resolution?: string;
  mode?: string;
  genre?: string;
  sound?: boolean;
}

export async function generateVideo(
  params: VideoGenParams,
  apiKey: string
): Promise<{ jobId: string }> {
  const body: Record<string, unknown> = {
    model: params.model,
    prompt: params.prompt,
    aspect_ratio: params.aspect_ratio ?? "9:16",
    duration: params.duration ?? 5,
  };
  if (params.resolution) body.resolution = params.resolution;
  if (params.mode) body.mode = params.mode;
  if (params.genre) body.genre = params.genre;
  if (params.sound !== undefined) body.sound = params.sound;

  const res = await fetch(`${BASE}/v1/generation`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Higgsfield API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  // Higgsfield returns { id, status, ... }
  return { jobId: data.id ?? data.job_id ?? data.generation_id };
}

export async function getJobStatus(jobId: string, apiKey: string): Promise<JobStatusResponse> {
  const res = await fetch(`${BASE}/v1/generation/${jobId}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Higgsfield status error ${res.status}: ${err}`);
  }

  const data: HiggsfieldJob = await res.json();

  const statusMap: Record<string, JobStatusResponse["status"]> = {
    pending: "pending",
    queued: "pending",
    processing: "processing",
    running: "processing",
    completed: "completed",
    succeeded: "completed",
    done: "completed",
    failed: "failed",
    error: "failed",
  };

  const normalized = statusMap[data.status?.toLowerCase()] ?? "pending";
  const videoUrl = data.output?.[0]?.url;

  return {
    jobId,
    status: normalized,
    videoUrl,
    thumbnailUrl: data.thumbnail_url,
    error: data.error,
  };
}

export async function checkBalance(apiKey: string): Promise<{ credits: number }> {
  const res = await fetch(`${BASE}/v1/balance`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) throw new Error(`Balance check failed: ${res.status}`);
  const data = await res.json();
  return { credits: data.credits ?? data.balance ?? 0 };
}
