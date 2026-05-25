"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import GeneratorPipeline from "@/components/GeneratorPipeline";
import { AlertTriangle, Settings } from "lucide-react";
import Link from "next/link";
import type { ApiConfig } from "@/lib/types";

const DEFAULT_CONFIG: ApiConfig = {
  anthropicKey: "",
  higgsfieldKey: "",
  defaultModel: "claude-sonnet-4-6",
  defaultDuration: 5,
  caveman: true,
};

export default function Home() {
  const [config, setConfig] = useState<ApiConfig>(DEFAULT_CONFIG);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("cave_config");
      if (raw) setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
  }, []);

  const missingKeys = !config.anthropicKey || !config.higgsfieldKey;

  if (!loaded) {
    return (
      <div className="min-h-screen bg-cave-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cave-accent/30 border-t-cave-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cave-bg">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-cave-accent/10 border border-cave-accent/20 rounded-full text-cave-accent text-xs font-medium mb-4">
            <span>🪨</span>
            <span>Caveman use Claude + Higgsfield. Caveman smart.</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-cave-text mb-2 tracking-tight">
            Instagram Reels{" "}
            <span className="bg-gradient-to-r from-cave-accent to-cave-accent-glow bg-clip-text text-transparent">
              Generator
            </span>
          </h1>
          <p className="text-cave-muted text-sm max-w-lg mx-auto">
            Paste script → Claude breaks into scenes → Higgsfield generates cinematic video clips.
            Caveman mode compresses prompts ~65% for maximum token efficiency.
          </p>
        </div>

        {/* Missing keys banner */}
        {missingKeys && (
          <div className="mb-6 flex items-center justify-between gap-3 bg-cave-fire/5 border border-cave-fire/20 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-cave-fire flex-shrink-0" />
              <p className="text-sm text-cave-text">
                {!config.anthropicKey && !config.higgsfieldKey
                  ? "Both API keys missing"
                  : !config.anthropicKey
                  ? "Anthropic API key missing"
                  : "Higgsfield API key missing"}
                {" — "}script analysis requires Claude, video generation requires Higgsfield.
              </p>
            </div>
            <Link href="/config" className="cave-btn-primary flex items-center gap-1.5 whitespace-nowrap text-xs">
              <Settings size={12} />
              Configure Keys
            </Link>
          </div>
        )}

        <GeneratorPipeline
          anthropicKey={config.anthropicKey}
          higgsfieldKey={config.higgsfieldKey}
          claudeModel={config.defaultModel}
        />
      </main>
    </div>
  );
}
