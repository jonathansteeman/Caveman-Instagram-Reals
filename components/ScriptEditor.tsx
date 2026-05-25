"use client";
import { useState } from "react";
import { Wand2, Zap, ChevronDown, ChevronUp } from "lucide-react";
import clsx from "clsx";

const EXAMPLE_SCRIPT = `🔥 Hook (0-3s): Close-up of hands smashing ice with a stone tool. Deep thudding sound.

📍 Scene 1 (3-8s): Wide shot of a prehistoric camp. Fire blazing. Tribe members busy.

💡 Scene 2 (8-14s): Hero holds up a glowing crystal — everyone stops.

🎯 Scene 3 (14-20s): Time-lapse: crystal transforms the camp into a modern city.

📣 CTA (20-25s): Text overlay: "Innovation never stops. swipe up."`;

interface Props {
  onAnalyze: (script: string, caveman: boolean) => void;
  loading: boolean;
}

export default function ScriptEditor({ onAnalyze, loading }: Props) {
  const [script, setScript] = useState("");
  const [caveMode, setCaveMode] = useState(true);
  const [showTips, setShowTips] = useState(false);

  const charCount = script.length;
  const estimatedTokens = Math.ceil(charCount / 4);

  return (
    <div className="cave-card flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-cave-text text-sm">Script Input</h2>
          <p className="text-cave-muted text-xs mt-0.5">Paste your Reels script — Claude will split it into scenes</p>
        </div>
        <button
          onClick={() => setShowTips(!showTips)}
          className="flex items-center gap-1 text-cave-muted hover:text-cave-text text-xs transition-colors"
        >
          Tips {showTips ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>

      {showTips && (
        <div className="bg-cave-stone/50 border border-cave-border rounded-lg p-3 text-xs text-cave-muted space-y-1">
          <p className="text-cave-accent font-medium">📜 Script Tips:</p>
          <p>• Include hook, main scenes, and CTA</p>
          <p>• Describe actions and emotions, not just text</p>
          <p>• 15-60 seconds total = 3-8 scenes</p>
          <p>• Mention visual elements: lighting, location, mood</p>
        </div>
      )}

      <div className="relative">
        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          placeholder={`Paste your Instagram Reels script here...\n\nExample:\n${EXAMPLE_SCRIPT}`}
          className="cave-input min-h-[200px] resize-none leading-relaxed font-mono text-xs"
          disabled={loading}
        />
        <div className="absolute bottom-2 right-2 text-cave-muted text-[10px]">
          {charCount} chars · ~{estimatedTokens} tokens
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer select-none group">
          <div className="relative">
            <input
              type="checkbox"
              checked={caveMode}
              onChange={(e) => setCaveMode(e.target.checked)}
              className="sr-only"
            />
            <div className={clsx(
              "w-9 h-5 rounded-full transition-colors",
              caveMode ? "bg-cave-accent" : "bg-cave-stone"
            )}>
              <div className={clsx(
                "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm",
                caveMode ? "translate-x-4" : "translate-x-0"
              )} />
            </div>
          </div>
          <span className="text-xs text-cave-muted group-hover:text-cave-text transition-colors">
            <Zap size={10} className="inline mr-0.5 text-cave-accent" />
            Caveman mode
          </span>
          {caveMode && (
            <span className="text-[10px] text-cave-accent bg-cave-accent/10 px-1.5 py-0.5 rounded-full border border-cave-accent/20">
              ~65% less tokens
            </span>
          )}
        </label>

        <div className="flex gap-2">
          <button
            onClick={() => setScript(EXAMPLE_SCRIPT)}
            className="cave-btn-ghost text-xs px-3 py-1.5"
            disabled={loading}
          >
            Load example
          </button>
          <button
            onClick={() => onAnalyze(script, caveMode)}
            disabled={loading || !script.trim()}
            className="cave-btn-primary flex items-center gap-1.5"
          >
            {loading ? (
              <>
                <span className="animate-spin-slow inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full" />
                Analyzing...
              </>
            ) : (
              <>
                <Wand2 size={14} />
                Analyze Script
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
