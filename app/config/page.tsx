"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import {
  Eye, EyeOff, CheckCircle2, Save, ExternalLink,
  Terminal, Key, Zap, AlertCircle, ChevronDown, ChevronUp
} from "lucide-react";
import type { ApiConfig } from "@/lib/types";
import clsx from "clsx";

const DEFAULT_CONFIG: ApiConfig = {
  anthropicKey: "",
  higgsfieldKey: "",
  defaultModel: "claude-sonnet-4-6",
  defaultDuration: 5,
  caveman: true,
};

const CLAUDE_MODELS = [
  { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6 (Recommended)", fast: true },
  { id: "claude-opus-4-7", label: "Claude Opus 4.7 (Most capable)", fast: false },
  { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5 (Fastest / cheapest)", fast: true },
];

function SecretInput({
  label, value, onChange, placeholder, disabled,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; disabled?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="block text-xs font-medium text-cave-muted mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="cave-input pr-9 font-mono"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-cave-muted hover:text-cave-text transition-colors"
        >
          {show ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
    </div>
  );
}

function SetupStep({
  n, title, children, defaultOpen = false
}: {
  n: number; title: string; children: React.ReactNode; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-cave-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-cave-stone/30 hover:bg-cave-stone/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-cave-accent/20 text-cave-accent text-xs font-bold flex items-center justify-center flex-shrink-0">
            {n}
          </span>
          <span className="text-sm font-medium text-cave-text">{title}</span>
        </div>
        {open ? <ChevronUp size={14} className="text-cave-muted" /> : <ChevronDown size={14} className="text-cave-muted" />}
      </button>
      {open && <div className="px-4 py-4 space-y-3 text-sm text-cave-muted">{children}</div>}
    </div>
  );
}

function Code({ children }: { children: string }) {
  return (
    <code className="px-1.5 py-0.5 bg-cave-stone rounded text-cave-accent font-mono text-xs">
      {children}
    </code>
  );
}

export default function ConfigPage() {
  const [config, setConfig] = useState<ApiConfig>(DEFAULT_CONFIG);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<"keys" | "setup">("keys");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("cave_config");
      if (raw) setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(raw) });
    } catch {}
  }, []);

  const update = <K extends keyof ApiConfig>(key: K, val: ApiConfig[K]) => {
    setConfig((p) => ({ ...p, [key]: val }));
    setSaved(false);
  };

  const save = () => {
    localStorage.setItem("cave_config", JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const hasAnthropicKey = config.anthropicKey.startsWith("sk-ant-");
  const hasHiggsfieldKey = config.higgsfieldKey.length > 10;

  return (
    <div className="min-h-screen bg-cave-bg">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-cave-text tracking-tight">Configuration</h1>
          <p className="text-cave-muted text-sm mt-1">
            Set up your API keys. Keys are stored in browser localStorage only — never sent anywhere except directly to the respective API.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-cave-border">
          {(["keys", "setup"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx(
                "px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px",
                tab === t
                  ? "border-cave-accent text-cave-accent"
                  : "border-transparent text-cave-muted hover:text-cave-text"
              )}
            >
              {t === "keys" ? "API Keys & Settings" : "Setup Guide"}
            </button>
          ))}
        </div>

        {tab === "keys" && (
          <div className="space-y-5">
            {/* Anthropic */}
            <div className="cave-card space-y-4">
              <div className="flex items-center gap-2">
                <Key size={16} className="text-cave-accent" />
                <h2 className="font-semibold text-sm text-cave-text">Anthropic (Claude)</h2>
                {hasAnthropicKey && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-400">
                    <CheckCircle2 size={11} /> Looks valid
                  </span>
                )}
              </div>
              <SecretInput
                label="API Key"
                value={config.anthropicKey}
                onChange={(v) => update("anthropicKey", v)}
                placeholder="sk-ant-api03-..."
              />
              <p className="text-xs text-cave-muted">
                Get your key at{" "}
                <a
                  href="https://console.anthropic.com/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cave-accent hover:underline inline-flex items-center gap-0.5"
                >
                  console.anthropic.com <ExternalLink size={10} />
                </a>
              </p>

              <div>
                <label className="block text-xs font-medium text-cave-muted mb-2">Claude Model</label>
                <div className="space-y-2">
                  {CLAUDE_MODELS.map((m) => (
                    <label key={m.id} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="model"
                        value={m.id}
                        checked={config.defaultModel === m.id}
                        onChange={() => update("defaultModel", m.id)}
                        className="accent-cave-accent"
                      />
                      <span className={clsx(
                        "text-xs transition-colors",
                        config.defaultModel === m.id ? "text-cave-text" : "text-cave-muted group-hover:text-cave-text"
                      )}>
                        {m.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Higgsfield */}
            <div className="cave-card space-y-4">
              <div className="flex items-center gap-2">
                <Key size={16} className="text-cave-fire" />
                <h2 className="font-semibold text-sm text-cave-text">Higgsfield AI (Video)</h2>
                {hasHiggsfieldKey && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-400">
                    <CheckCircle2 size={11} /> Key entered
                  </span>
                )}
              </div>
              <SecretInput
                label="API Key"
                value={config.higgsfieldKey}
                onChange={(v) => update("higgsfieldKey", v)}
                placeholder="hf-..."
              />
              <p className="text-xs text-cave-muted">
                Get your key at{" "}
                <a
                  href="https://higgsfield.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cave-accent hover:underline inline-flex items-center gap-0.5"
                >
                  higgsfield.ai <ExternalLink size={10} />
                </a>{" "}
                → Account → API Keys
              </p>

              <div>
                <label className="block text-xs font-medium text-cave-muted mb-1.5">
                  Default Clip Duration (seconds)
                </label>
                <select
                  value={config.defaultDuration}
                  onChange={(e) => update("defaultDuration", Number(e.target.value))}
                  className="cave-input w-32"
                >
                  {[4, 5, 6, 8, 10, 12, 15].map((d) => (
                    <option key={d} value={d}>{d}s</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Caveman */}
            <div className="cave-card space-y-3">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-cave-accent" />
                <h2 className="font-semibold text-sm text-cave-text">Caveman Mode</h2>
                <a
                  href="https://github.com/JuliusBrussee/caveman"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto text-xs text-cave-muted hover:text-cave-accent flex items-center gap-0.5 transition-colors"
                >
                  JuliusBrussee/caveman <ExternalLink size={10} />
                </a>
              </div>
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="relative mt-0.5">
                  <input
                    type="checkbox"
                    checked={config.caveman}
                    onChange={(e) => update("caveman", e.target.checked)}
                    className="sr-only"
                  />
                  <div className={clsx("w-9 h-5 rounded-full transition-colors", config.caveman ? "bg-cave-accent" : "bg-cave-stone")}>
                    <div className={clsx("absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm", config.caveman ? "translate-x-4" : "translate-x-0")} />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-cave-text">Enable token compression</p>
                  <p className="text-xs text-cave-muted mt-0.5">
                    Applies caveman-style compression to LLM prompts. Reduces token usage ~65% while keeping accuracy.
                    <em> Why use many token when few do trick.</em>
                  </p>
                </div>
              </label>
            </div>

            {/* Save */}
            <button onClick={save} className="cave-btn-primary w-full flex items-center justify-center gap-2">
              {saved ? (
                <><CheckCircle2 size={14} /> Saved!</>
              ) : (
                <><Save size={14} /> Save Configuration</>
              )}
            </button>

            <p className="text-center text-xs text-cave-muted flex items-center justify-center gap-1">
              <AlertCircle size={10} />
              Keys stored in browser localStorage only. Never transmitted to our servers.
            </p>
          </div>
        )}

        {tab === "setup" && (
          <div className="space-y-4">
            <p className="text-sm text-cave-muted">
              Follow these steps to get your API keys and set up the Caveman Reels generator.
            </p>

            <SetupStep n={1} title="Get Anthropic (Claude) API Key" defaultOpen>
              <div className="space-y-3">
                <p>Claude analyzes your script and breaks it into cinematic scene descriptions.</p>
                <ol className="space-y-2 list-none">
                  <li className="flex gap-2"><span className="text-cave-accent">1.</span> Go to{" "}
                    <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-cave-accent hover:underline inline-flex items-center gap-0.5">
                      console.anthropic.com <ExternalLink size={10} />
                    </a>
                  </li>
                  <li className="flex gap-2"><span className="text-cave-accent">2.</span> Sign up / log in</li>
                  <li className="flex gap-2"><span className="text-cave-accent">3.</span> Navigate to <Code>Settings → API Keys</Code></li>
                  <li className="flex gap-2"><span className="text-cave-accent">4.</span> Click <Code>Create Key</Code> and copy it</li>
                  <li className="flex gap-2"><span className="text-cave-accent">5.</span> Paste in the <strong>API Keys</strong> tab above</li>
                </ol>
                <div className="bg-cave-stone/50 rounded-lg p-3 text-xs">
                  <p className="text-cave-accent font-medium mb-1">💡 Recommended model: Claude Sonnet 4.6</p>
                  <p>Fast, accurate scene analysis. Haiku 4.5 is cheaper if you're on a budget.</p>
                </div>
              </div>
            </SetupStep>

            <SetupStep n={2} title="Get Higgsfield API Key">
              <div className="space-y-3">
                <p>Higgsfield generates the actual video clips from scene descriptions.</p>
                <ol className="space-y-2 list-none">
                  <li className="flex gap-2"><span className="text-cave-accent">1.</span> Go to{" "}
                    <a href="https://higgsfield.ai" target="_blank" rel="noopener noreferrer" className="text-cave-accent hover:underline inline-flex items-center gap-0.5">
                      higgsfield.ai <ExternalLink size={10} />
                    </a>
                  </li>
                  <li className="flex gap-2"><span className="text-cave-accent">2.</span> Create an account and add credits</li>
                  <li className="flex gap-2"><span className="text-cave-accent">3.</span> Go to <Code>Account → API Keys</Code></li>
                  <li className="flex gap-2"><span className="text-cave-accent">4.</span> Generate a new API key</li>
                  <li className="flex gap-2"><span className="text-cave-accent">5.</span> Paste in the <strong>API Keys</strong> tab above</li>
                </ol>
                <div className="bg-cave-stone/50 rounded-lg p-3 text-xs space-y-1">
                  <p className="text-cave-accent font-medium">🎬 Available Video Models:</p>
                  <p>• <strong>Seedance 2.0</strong> — reference-driven, consistent identity</p>
                  <p>• <strong>Cinema Studio 3.0</strong> — highest quality cinematic</p>
                  <p>• <strong>Kling 3.0</strong> — multi-shot, audio sync</p>
                  <p>• <strong>Marketing Studio</strong> — product ads & UGC</p>
                  <p>Claude picks the best model per scene automatically.</p>
                </div>
              </div>
            </SetupStep>

            <SetupStep n={3} title="Caveman Mode (Token Efficiency)">
              <div className="space-y-3">
                <p>
                  Based on <a href="https://github.com/JuliusBrussee/caveman" target="_blank" rel="noopener noreferrer" className="text-cave-accent hover:underline">JuliusBrussee/caveman</a> — a Claude Code skill for ultra-compressed LLM communication.
                </p>
                <div className="bg-cave-stone/50 rounded-lg p-3 font-mono text-xs space-y-1">
                  <p className="text-cave-muted"># How caveman works:</p>
                  <p className="text-green-400">brain still big. cost go down forever.</p>
                  <p className="text-cave-muted"># Standard prompt: ~400 tokens</p>
                  <p className="text-cave-muted"># Caveman prompt: ~140 tokens</p>
                  <p className="text-cave-accent">65% token savings. same accuracy.</p>
                </div>
                <p>
                  When enabled, all Claude prompts are compressed using caveman-style rules — removing filler phrases, redundant clauses, and pleasantries while preserving full technical accuracy.
                </p>
                <div className="flex items-start gap-2 bg-cave-accent/5 border border-cave-accent/20 rounded-lg p-3 text-xs">
                  <Zap size={12} className="text-cave-accent flex-shrink-0 mt-0.5" />
                  <p>Recommended: keep enabled. The AI still understands you perfectly, just fewer tokens used.</p>
                </div>
              </div>
            </SetupStep>

            <SetupStep n={4} title="Optional: MCP Integration (Advanced)">
              <div className="space-y-3">
                <p>
                  For local Claude Code usage, the Higgsfield MCP server is also available. This gives you access to video generation directly inside your Claude Code sessions.
                </p>
                <div className="bg-cave-stone/50 rounded-lg p-3 font-mono text-xs space-y-2">
                  <div className="flex items-center gap-2 text-cave-muted mb-2">
                    <Terminal size={10} />
                    <span>~/.claude/settings.json</span>
                  </div>
                  <pre className="text-cave-text text-[10px] leading-relaxed overflow-x-auto">{`{
  "mcpServers": {
    "higgsfield": {
      "command": "npx",
      "args": ["-y", "@higgsfield/mcp-server"],
      "env": {
        "HIGGSFIELD_API_KEY": "your-key-here"
      }
    }
  }
}`}</pre>
                </div>
                <p className="text-xs">
                  Install caveman for Claude Code:
                </p>
                <div className="bg-cave-stone/50 rounded-lg p-3 font-mono text-xs">
                  <p className="text-cave-muted"># macOS / Linux / WSL</p>
                  <p className="text-cave-accent">curl -fsSL https://raw.githubusercontent.com/JuliusBrussee/caveman/main/install.sh | bash</p>
                </div>
              </div>
            </SetupStep>

            <SetupStep n={5} title="Writing Good Scripts for Reels">
              <div className="space-y-3">
                <p>Claude works best when your script describes visual scenes, not just text content.</p>
                <div className="grid grid-cols-1 gap-3 text-xs">
                  <div className="bg-red-400/5 border border-red-400/20 rounded-lg p-3">
                    <p className="text-red-400 font-medium mb-1">❌ Too vague:</p>
                    <p>"Check out our new product. It's amazing. Buy now."</p>
                  </div>
                  <div className="bg-green-400/5 border border-green-400/20 rounded-lg p-3">
                    <p className="text-green-400 font-medium mb-1">✅ Scene-rich:</p>
                    <p>"Hook: Hands unwrapping a glowing package in dim light.<br />
                    Scene: Product emerges — golden hour lighting, dramatic reveal.<br />
                    CTA: Person smiling, holding product up to camera in sunlight."</p>
                  </div>
                </div>
                <p>Target: 15-60 seconds total = 3-8 scenes × 4-8 seconds each.</p>
              </div>
            </SetupStep>
          </div>
        )}
      </main>
    </div>
  );
}
