export interface Scene {
  id: string;
  index: number;
  title: string;
  scriptLine: string;
  visualPrompt: string;
  duration: number;
  aspectRatio: "9:16";
  model: string;
  status: "pending" | "generating" | "polling" | "done" | "error";
  jobId?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  errorMsg?: string;
  tokensUsed?: number;
}

export interface ReelProject {
  id: string;
  title: string;
  script: string;
  scenes: Scene[];
  createdAt: string;
  totalTokens: number;
}

export interface ApiConfig {
  anthropicKey: string;
  higgsfieldKey: string;
  defaultModel: string;
  defaultDuration: number;
  caveman: boolean;
}

export interface AnalyzeScriptResponse {
  scenes: Omit<Scene, "id" | "status" | "jobId" | "videoUrl" | "thumbnailUrl" | "errorMsg">[];
  title: string;
  tokensUsed: number;
  compressed: boolean;
}

export interface GenerateVideoResponse {
  jobId: string;
  status: string;
  estimatedSeconds?: number;
}

export interface JobStatusResponse {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed";
  videoUrl?: string;
  thumbnailUrl?: string;
  progress?: number;
  error?: string;
}

export interface HiggsfieldJob {
  id: string;
  status: string;
  output?: { url: string }[];
  thumbnail_url?: string;
  error?: string;
}
