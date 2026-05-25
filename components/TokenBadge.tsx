"use client";
import { Zap } from "lucide-react";

interface Props {
  tokensUsed: number;
  compressed: boolean;
  savedPct?: number;
}

export default function TokenBadge({ tokensUsed, compressed, savedPct }: Props) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <div className="flex items-center gap-1 px-2 py-1 bg-cave-stone border border-cave-border rounded-full">
        <Zap size={10} className="text-cave-accent" />
        <span className="text-cave-muted">{tokensUsed.toLocaleString()} tokens used</span>
      </div>
      {compressed && savedPct != null && savedPct > 0 && (
        <div className="flex items-center gap-1 px-2 py-1 bg-cave-accent/10 border border-cave-accent/20 rounded-full">
          <span className="text-cave-accent font-medium">🪨 {savedPct}% saved</span>
        </div>
      )}
    </div>
  );
}
