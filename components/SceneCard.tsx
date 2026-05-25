"use client";
import { Play, Loader2, AlertCircle, CheckCircle2, Clock, Download, RefreshCw } from "lucide-react";
import clsx from "clsx";
import type { Scene } from "@/lib/types";

interface Props {
  scene: Scene;
  onGenerate: (scene: Scene) => void;
  onRetry: (scene: Scene) => void;
  higgsfieldKeySet: boolean;
}

const STATUS_CONFIG = {
  pending: { label: "Pending", color: "text-cave-muted bg-cave-stone", icon: Clock },
  generating: { label: "Submitting", color: "text-yellow-400 bg-yellow-400/10", icon: Loader2 },
  polling: { label: "Generating", color: "text-blue-400 bg-blue-400/10", icon: Loader2 },
  done: { label: "Ready", color: "text-green-400 bg-green-400/10", icon: CheckCircle2 },
  error: { label: "Error", color: "text-red-400 bg-red-400/10", icon: AlertCircle },
};

const MODEL_LABELS: Record<string, string> = {
  seedance_2_0: "Seedance 2.0",
  cinematic_studio_3_0: "Cinema Studio 3.0",
  kling3_0: "Kling 3.0",
  marketing_studio_video: "Marketing Studio",
  cinematic_studio_video_v2: "Cinema Studio v2",
};

export default function SceneCard({ scene, onGenerate, onRetry, higgsfieldKeySet }: Props) {
  const cfg = STATUS_CONFIG[scene.status];
  const StatusIcon = cfg.icon;

  return (
    <div className={clsx(
      "cave-card flex flex-col gap-3 transition-all duration-300",
      scene.status === "done" && "border-green-400/20",
      scene.status === "error" && "border-red-400/20",
      (scene.status === "generating" || scene.status === "polling") && "border-cave-accent/30"
    )}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cave-accent/20 text-cave-accent text-xs font-bold flex items-center justify-center">
            {scene.index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-cave-text truncate">{scene.title}</p>
            <p className="text-[10px] text-cave-muted mt-0.5">
              {MODEL_LABELS[scene.model] ?? scene.model} · {scene.duration}s · 9:16
            </p>
          </div>
        </div>
        <span className={clsx("status-badge flex-shrink-0", cfg.color)}>
          <StatusIcon size={10} className={clsx(
            (scene.status === "generating" || scene.status === "polling") && "animate-spin"
          )} />
          {cfg.label}
        </span>
      </div>

      {/* Script line */}
      <p className="text-xs text-cave-muted italic border-l-2 border-cave-accent/30 pl-2 leading-relaxed">
        "{scene.scriptLine}"
      </p>

      {/* Visual prompt */}
      <div className="bg-cave-stone/40 rounded-lg p-2.5">
        <p className="text-[10px] text-cave-accent font-medium mb-1 uppercase tracking-wide">Visual Prompt</p>
        <p className="text-xs text-cave-text leading-relaxed">{scene.visualPrompt}</p>
      </div>

      {/* Video preview or generation progress */}
      {scene.status === "done" && scene.videoUrl ? (
        <div className="relative rounded-lg overflow-hidden bg-black aspect-[9/16] max-h-48">
          <video
            src={scene.videoUrl}
            poster={scene.thumbnailUrl}
            controls
            className="w-full h-full object-cover"
            playsInline
          />
          <a
            href={scene.videoUrl}
            download={`scene-${scene.index + 1}.mp4`}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 right-2 p-1.5 bg-black/70 hover:bg-black rounded-lg text-white transition-colors"
            title="Download"
          >
            <Download size={12} />
          </a>
        </div>
      ) : (scene.status === "generating" || scene.status === "polling") ? (
        <div className="rounded-lg overflow-hidden aspect-[9/16] max-h-48 bg-cave-stone flex flex-col items-center justify-center gap-2 shimmer-bg">
          <div className="w-8 h-8 rounded-full border-2 border-cave-accent/30 border-t-cave-accent animate-spin" />
          <p className="text-xs text-cave-muted">
            {scene.status === "generating" ? "Submitting job..." : "Generating video..."}
          </p>
        </div>
      ) : null}

      {/* Error */}
      {scene.status === "error" && scene.errorMsg && (
        <div className="flex items-start gap-2 bg-red-400/5 border border-red-400/20 rounded-lg p-2.5">
          <AlertCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-300">{scene.errorMsg}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {scene.status === "pending" && (
          <button
            onClick={() => onGenerate(scene)}
            disabled={!higgsfieldKeySet}
            className="cave-btn-primary flex-1 flex items-center justify-center gap-1.5 text-xs"
          >
            <Play size={12} />
            Generate Video
          </button>
        )}
        {scene.status === "error" && (
          <button
            onClick={() => onRetry(scene)}
            disabled={!higgsfieldKeySet}
            className="cave-btn-primary flex-1 flex items-center justify-center gap-1.5 text-xs"
          >
            <RefreshCw size={12} />
            Retry
          </button>
        )}
        {(scene.status === "generating" || scene.status === "polling") && (
          <div className="flex-1 flex items-center justify-center gap-1.5 text-xs text-cave-muted">
            <Loader2 size={12} className="animate-spin" />
            This takes 30-120 seconds...
          </div>
        )}
      </div>
    </div>
  );
}
