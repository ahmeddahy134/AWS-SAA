"use client";

import { useEffect, useMemo, useState } from "react";
import { getTopics, searchQuestions, type Question } from "@/lib/questions";
import { Search as SearchIcon } from "lucide-react";
import { useCategory } from "@/app/providers";

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function SearchPage() {
  const { category } = useCategory();
  const [q, setQ] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState<{ topic: string; count: number }[]>([]);

  useEffect(() => {
    setTopics(getTopics(category));
    setTopic("");
  }, [category]);

  const results: Question[] = useMemo(
    () =>
      searchQuestions({
        q: q || undefined,
        difficulty: difficulty || undefined,
        topic: topic || undefined,
        category,
      }),
    [q, difficulty, topic, category]
  );

  return (
    <div className="max-w-4xl mx-auto fade-in">
      <h1 className="text-2xl font-bold mb-1">Search Questions</h1>
      <p className="text-sm text-[rgb(var(--text-muted))] mb-6">
        Search by keyword, AWS service, topic, or difficulty.
      </p>

      <div className="card rounded-2xl p-4 mb-6 space-y-3">
        <div className="relative">
          <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[rgb(var(--text-muted))]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search question text, tags, service names..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[rgb(var(--border))] bg-transparent text-sm"
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] text-[rgb(var(--text))] text-sm"
          >
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t.topic} value={t.topic}>
                {t.topic}
              </option>
            ))}
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] text-[rgb(var(--text))] text-sm"
          >
            <option value="">All difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-[rgb(var(--text-muted))] mb-3">{results.length} result(s)</p>

      <div className="space-y-3">
        {results.map((item) => (
          <div key={item.id} className="card rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500 font-semibold">
                {item.topic}
              </span>
              <span className="text-[rgb(var(--text-muted))]">{item.difficulty}</span>
            </div>
            <p className="text-sm leading-relaxed">{item.question}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {item.awsServices.map((s) => (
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
