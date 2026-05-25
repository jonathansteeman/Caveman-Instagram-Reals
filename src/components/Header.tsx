import { Settings, Zap, Film } from "lucide-react";
import clsx from "clsx";

interface Props {
  page: "generator" | "config";
  onNav: (page: "generator" | "config") => void;
}

export default function Header({ page, onNav }: Props) {
  return (
    <header className="sticky top-0 z-50 border-b border-cave-border bg-cave-bg/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <button onClick={() => onNav("generator")} className="flex items-center gap-2 group">
          <span className="text-2xl select-none">🪨</span>
          <div>
            <span className="font-bold text-cave-text text-sm tracking-tight">Caveman</span>
            <span className="text-cave-accent font-bold text-sm"> Reels</span>
          </div>
          <span className="hidden sm:flex items-center gap-1 ml-2 px-2 py-0.5 bg-cave-accent/10 rounded-full text-cave-accent text-[10px] font-medium border border-cave-accent/20">
            <Zap size={9} /> CAVE MODE
          </span>
        </button>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => onNav("generator")}
            className={clsx(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors",
              page === "generator" ? "bg-cave-accent/20 text-cave-accent-glow" : "text-cave-muted hover:text-cave-text"
            )}
          >
            <Film size={14} />
            Generator
          </button>
          <button
            onClick={() => onNav("config")}
            className={clsx(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors",
              page === "config" ? "bg-cave-accent/20 text-cave-accent-glow" : "text-cave-muted hover:text-cave-text"
            )}
          >
            <Settings size={14} />
            Config
          </button>
        </nav>
      </div>
    </header>
  );
}
