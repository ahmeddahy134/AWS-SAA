"use client";

import { useEffect, useState } from "react";
import * as store from "@/lib/store";
import type { Question } from "@/lib/questions";
import { Star, XCircle, Download } from "lucide-react";
import clsx from "clsx";

const TABS = [
  { key: "favorite", label: "Favorites" },
  { key: "review_later", label: "Review Later" },
  { key: "incorrect", label: "Incorrect" },
] as const;

export default function BookmarksPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("favorite");
  const [items, setItems] = useState<Question[]>([]);

  function refresh() {
    if (tab === "incorrect") {
      setItems(store.getIncorrectQuestions());
    } else {
      setItems(store.listBookmarks(tab).map((b) => b.question));
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  function exportData(format: "csv" | "json") {
    if (tab === "incorrect") store.exportWrongQuestions(format);
    else store.exportBookmarks(format);
  }

  function removeItem(questionId: string) {
    store.removeBookmark(questionId, tab as any);
    refresh();
  }

  return (
    <div className="max-w-3xl mx-auto fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold mb-1">Bookmarks</h1>
          <p className="text-sm text-[rgb(var(--text-muted))]">Saved, flagged, and missed questions.</p>
        </div>
        <button
          onClick={() => exportData("csv")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[rgb(var(--border))] text-sm font-medium hover:border-brand-500"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              "px-4 py-2 rounded-xl text-sm font-medium transition-colors",
              tab === t.key ? "bg-brand-600 text-white" : "border border-[rgb(var(--border))] text-[rgb(var(--text-muted))]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {items.length === 0 && (
          <div className="card rounded-2xl p-8 text-center text-sm text-[rgb(var(--text-muted))]">
            Nothing here yet.
          </div>
        )}
        {items.map((q) => (
          <div key={q.id} className="card rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm leading-relaxed flex-1">{q.question}</p>
              {tab !== "incorrect" ? (
                <button
                  onClick={() => removeItem(q.id)}
                  className="text-[rgb(var(--text-muted))] hover:text-danger flex-shrink-0"
                >
                  <XCircle size={18} />
                </button>
              ) : (
                <Star size={16} className="text-warning flex-shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {q.awsServices.map((s) => (
                <span key={s} className="px-2 py-0.5 rounded-full bg-[rgb(var(--border))]/40 text-xs">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
