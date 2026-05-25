import { useState, useCallback, useRef } from "react";
import { Play, Layers, Download, AlertCircle } from "lucide-react";
import ScriptEditor from "./ScriptEditor";
import SceneCard from "./SceneCard";
import TokenBadge from "./TokenBadge";
import type { Scene, AnalyzeScriptResponse } from "@/lib/types";
import { tokenSavings } from "@/lib/caveman";
import { analyzeScript } from "@/lib/claude";
import { generateVideo, getJobStatus } from "@/lib/higgsfield";

interface Props {
  anthropicKey: string;
  higgsfieldKey: string;
  claudeModel: string;
  onGoConfig: () => void;
}

function makeId() {
  return Math.random().toString(36).slice(2, 9);
}

export default function GeneratorPipeline({ anthropicKey, higgsfieldKey, claudeModel, onGoConfig }: Props) {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [projectTitle, setProjectTitle] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalTokens, setTotalTokens] = useState(0);
  const [compressed, setCompressed] = useState(false);
  const [originalScript, setOriginalScript] = useState("");
  const pollRefs = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  const updateScene = useCallback((id: string, patch: Partial<Scene>) => {
    setScenes((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const handleAnalyze = async (script: string, caveMode: boolean) => {
    if (!anthropicKey) {
      setError("Anthropic API key not set.");
      return;
    }
    setAnalyzing(true);
    setError(null);
    setScenes([]);
    setOriginalScript(script);

    try {
      const data: AnalyzeScriptResponse = await analyzeScript(script, anthropicKey, caveMode, claudeModel);
      setProjectTitle(data.title);
      setTotalTokens(data.tokensUsed);
      setCompressed(data.compressed);
      setScenes(
        data.scenes.map((s) => ({
          ...s,
          id: makeId(),
          status: "pending",
          aspectRatio: "9:16",
        }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setAnalyzing(false);
    }
  };

  const startPolling = useCallback(
    (scene: Scene) => {
      if (!scene.jobId) return;
      const timer = setInterval(async () => {
        try {
          const data = await getJobStatus(scene.jobId!, higgsfieldKey);
          if (data.status === "completed" && data.videoUrl) {
            clearInterval(pollRefs.current[scene.id]);
            updateScene(scene.id, { status: "done", videoUrl: data.videoUrl, thumbnailUrl: data.thumbnailUrl });
          } else if (data.status === "failed") {
            clearInterval(pollRefs.current[scene.id]);
            updateScene(scene.id, { status: "error", errorMsg: data.error ?? "Generation failed" });
          }
        } catch {
          // keep polling on transient errors
        }
      }, 5000);
      pollRefs.current[scene.id] = timer;
    },
    [higgsfieldKey, updateScene]
  );

  const handleGenerate = useCallback(
    async (scene: Scene) => {
      if (!higgsfieldKey) {
        setError("Higgsfield API key not set.");
        return;
      }
      updateScene(scene.id, { status: "generating", errorMsg: undefined });
      try {
        const { jobId } = await generateVideo(
          { model: scene.model, prompt: scene.visualPrompt, aspect_ratio: "9:16", duration: scene.duration },
          higgsfieldKey
        );
        updateScene(scene.id, { status: "polling", jobId });
        startPolling({ ...scene, jobId });
      } catch (e) {
        updateScene(scene.id, {
          status: "error",
          errorMsg: e instanceof Error ? e.message : "Generation failed",
        });
      }
    },
    [higgsfieldKey, updateScene, startPolling]
  );

  const handleGenerateAll = () => {
    scenes.filter((s) => s.status === "pending").forEach((s) => handleGenerate(s));
  };

  const savings = compressed && originalScript
    ? tokenSavings(originalScript, originalScript.slice(0, Math.ceil(originalScript.length * 0.35)))
    : null;

  const allDone = scenes.length > 0 && scenes.every((s) => s.status === "done");
  const anyActive = scenes.some((s) => s.status === "generating" || s.status === "polling");
  const pendingCount = scenes.filter((s) => s.status === "pending").length;

  return (
    <div className="space-y-6">
      <ScriptEditor onAnalyze={handleAnalyze} loading={analyzing} />

      {error && (
        <div className="flex items-start gap-2 bg-red-400/5 border border-red-400/20 rounded-xl p-3">
          <AlertCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {scenes.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="font-semibold text-cave-text flex items-center gap-2">
                <Layers size={16} className="text-cave-accent" />
                {projectTitle}
              </h2>
              <p className="text-xs text-cave-muted mt-0.5">{scenes.length} scenes detected</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <TokenBadge tokensUsed={totalTokens} compressed={compressed} savedPct={savings?.pct} />
              {pendingCount > 0 && !anyActive && (
                <button
                  onClick={handleGenerateAll}
                  disabled={!higgsfieldKey}
                  className="cave-btn-primary flex items-center gap-1.5 text-xs"
                >
                  <Play size={12} />
                  Generate All ({pendingCount})
                </button>
              )}
              {allDone && (
                <span className="flex items-center gap-1.5 text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-3 py-1.5 rounded-lg">
                  <Download size={12} />
                  All videos ready!
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {scenes.map((scene) => (
              <SceneCard
                key={scene.id}
                scene={scene}
                onGenerate={handleGenerate}
                onRetry={handleGenerate}
                higgsfieldKeySet={!!higgsfieldKey}
              />
            ))}
          </div>

          {!higgsfieldKey && (
            <div className="flex items-center gap-2 text-xs text-cave-muted border border-cave-border rounded-lg p-3">
              <AlertCircle size={12} className="text-cave-fire" />
              Higgsfield API key not configured.{" "}
              <button onClick={onGoConfig} className="text-cave-accent hover:underline">Set it up in Config →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
