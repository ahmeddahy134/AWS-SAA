"use client";

import clsx from "clsx";
import { Flag } from "lucide-react";

export interface PaletteItem {
  index: number;
  answered: boolean;
  flagged: boolean;
}

export function QuestionPalette({
  items,
  currentIndex,
  onNavigate,
}: {
  items: PaletteItem[];
  currentIndex: number;
  onNavigate: (index: number) => void;
}) {
  const answeredCount = items.filter((i) => i.answered).length;

  return (
    <div className="card rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">Question Palette</h3>
        <span className="text-xs text-[rgb(var(--text-muted))]">
          {answeredCount}/{items.length} answered
        </span>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-6 gap-2 max-h-72 overflow-y-auto pr-1">
        {items.map((item) => (
          <button
            key={item.index}
            onClick={() => onNavigate(item.index)}
            className={clsx(
              "relative h-9 w-9 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors",
              item.index === currentIndex
                ? "ring-2 ring-brand-500"
                : "",
              item.answered
                ? "bg-brand-600 text-white"
                : "bg-[rgb(var(--border))]/40 text-[rgb(var(--text-muted))]"
            )}
          >
            {item.index + 1}
            {item.flagged && (
              <Flag size={10} className="absolute -top-1 -right-1 fill-warning text-warning" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-1.5 text-xs text-[rgb(var(--text-muted))]">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-brand-600 inline-block" /> Answered
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[rgb(var(--border))]/40 inline-block" /> Unanswered
        </div>
        <div className="flex items-center gap-2">
          <Flag size={12} className="fill-warning text-warning" /> Flagged for review
        </div>
      </div>
    </div>
  );
}
