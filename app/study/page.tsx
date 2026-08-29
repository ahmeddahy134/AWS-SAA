"use client";

import { useEffect, useState } from "react";
import { getTopics, searchQuestions, type Question } from "@/lib/questions";
import { ChevronRight } from "lucide-react";
import { useCategory } from "@/app/providers";

export default function StudyPage() {
  const { category } = useCategory();
  const [topics, setTopics] = useState<{ topic: string; count: number }[]>([]);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    setTopics(getTopics(category));
    setActiveTopic(null);
    setQuestions([]);
  }, [category]);

  useEffect(() => {
    if (activeTopic) setQuestions(searchQuestions({ topic: activeTopic, category }));
  }, [activeTopic, category]);

  return (
    <div className="max-w-6xl mx-auto fade-in">
      <h1 className="text-2xl font-bold mb-1">Study Mode</h1>
      <p className="text-sm text-[rgb(var(--text-muted))] mb-6">
        Browse the question bank by topic, with full explanations shown inline — no timer, no pressure.
      </p>

      <div className="grid md:grid-cols-[240px_1fr] gap-6">
        <div className="card rounded-2xl p-3 h-fit">
          {topics.map((t) => (
            <button
              key={t.topic}
              onClick={() => setActiveTopic(t.topic)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeTopic === t.topic
                  ? "bg-brand-600 text-white"
                  : "text-[rgb(var(--text-muted))] hover:bg-brand-500/10"
              }`}
            >
              {t.topic}
              <span className="text-xs opacity-70">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {!activeTopic && (
            <div className="card rounded-2xl p-8 text-center text-sm text-[rgb(var(--text-muted))]">
              Select a topic on the left to start browsing.
            </div>
          )}
          {questions.map((q) => (
            <details key={q.id} className="card rounded-2xl p-5 group">
              <summary className="cursor-pointer flex items-start justify-between gap-3 list-none">
                <span className="text-sm md:text-base font-medium leading-relaxed">{q.question}</span>
                <ChevronRight size={18} className="flex-shrink-0 mt-1 transition-transform group-open:rotate-90" />
              </summary>
              <div className="mt-4 space-y-2">
                {Array.isArray(q.correctAnswer) && (
                  <p className="text-xs text-[rgb(var(--text-muted))] pb-1">
                    Select {q.correctAnswer.length} correct answers
                  </p>
                )}
                {q.options.map((opt, idx) => {
                  const isCorrect = Array.isArray(q.correctAnswer)
                    ? q.correctAnswer.includes(idx)
                    : idx === q.correctAnswer;
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-2 rounded-lg text-sm border ${
                        isCorrect ? "border-success bg-success/10" : "border-[rgb(var(--border))]"
                      }`}
                    >
                      <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </div>
                  );
                })}
                {q.explanation && <p className="text-sm text-[rgb(var(--text-muted))] pt-2">{q.explanation}</p>}
                {q.examTip && (
                  <p className="text-sm text-brand-500 pt-1">
                    <span className="font-semibold">Exam tip: </span>
                    {q.examTip}
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
