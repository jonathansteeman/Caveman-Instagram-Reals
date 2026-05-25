import type { HiggsfieldJob, JobStatusResponse } from "./types";

// Higgsfield REST API — called directly from the browser with the user's own API key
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

async function hfetch(path: string, apiKey: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Higgsfield ${res.status}: ${body || res.statusText}`);
  }
  return res;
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

  const res = await hfetch("/v1/generation", apiKey, {
    method: "POST",
    body: JSON.stringify(body),
  });

  const data = await res.json();
  const jobId = data.id ?? data.job_id ?? data.generation_id;
  if (!jobId) throw new Error("Higgsfield returned no job ID");
  return { jobId };
}

export async function getJobStatus(jobId: string, apiKey: string): Promise<JobStatusResponse> {
  const res = await hfetch(`/v1/generation/${jobId}`, apiKey);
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

  return {
    jobId,
    status: normalized,
    videoUrl: data.output?.[0]?.url,
    thumbnailUrl: data.thumbnail_url,
    error: data.error,
  };
}

export async function checkBalance(apiKey: string): Promise<{ credits: number }> {
  const res = await hfetch("/v1/balance", apiKey);
  const data = await res.json();
  return { credits: data.credits ?? data.balance ?? 0 };
}
