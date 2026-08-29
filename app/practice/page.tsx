"use client";

import { useEffect, useState } from "react";
import { getTopics, getQuestionById, type Question } from "@/lib/questions";
import * as store from "@/lib/store";
import { QuestionCard } from "@/components/QuestionCard";
import { ChevronLeft, ChevronRight, Bookmark, Shuffle } from "lucide-react";
import { useCategory } from "@/app/providers";

export default function PracticePage() {
  const { category } = useCategory();
  const [topics, setTopics] = useState<{ topic: string; count: number }[]>([]);
  const [topicFilter, setTopicFilter] = useState<string>("");

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | number[] | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; correctAnswer: number | number[] } | null>(null);

  useEffect(() => {
    setTopics(getTopics(category));
  }, [category]);

  function start() {
    const { session, questions: qs } = store.startSession({
      mode: "practice",
      topic: topicFilter || undefined,
      category,
    });
    setSessionId(session.id);
    setQuestions(qs);
    setCurrent(0);
    setSelected(null);
    setFeedback(null);
  }

  function handleSelect(optionIndex: number) {
    if (feedback || !sessionId) return;
    const q = questions[current];
    const isMulti = Array.isArray(q.correctAnswer);

    if (isMulti) {
      const multiCorrect = q.correctAnswer as number[];
      let newSelected: number[] = Array.isArray(selected) ? [...selected] : [];
      if (newSelected.includes(optionIndex)) {
        newSelected = newSelected.filter((i) => i !== optionIndex);
      } else {
        newSelected.push(optionIndex);
      }
      setSelected(newSelected);

      if (newSelected.length === multiCorrect.length) {
        const res = store.answerQuestion(sessionId, q.id, newSelected);
        if (res) setFeedback({ isCorrect: res.isCorrect, correctAnswer: res.correctAnswer });
      }
    } else {
      setSelected(optionIndex);
      const res = store.answerQuestion(sessionId, q.id, optionIndex);
      if (res) setFeedback({ isCorrect: res.isCorrect, correctAnswer: res.correctAnswer });
    }
  }

  function next() {
    setCurrent((c) => Math.min(c + 1, questions.length - 1));
    setSelected(null);
    setFeedback(null);
  }
  function prev() {
    setCurrent((c) => Math.max(c - 1, 0));
    setSelected(null);
    setFeedback(null);
  }

  function bookmark() {
    const q = questions[current];
    store.addBookmark(q.id, "favorite");
  }

  if (!sessionId) {
    return (
      <div className="max-w-lg mx-auto fade-in">
        <h1 className="text-2xl font-bold mb-1">Practice Mode</h1>
        <p className="text-sm text-[rgb(var(--text-muted))] mb-6">
          Get instant feedback, full explanations, and exam tips after every answer.
        </p>
        <div className="card rounded-2xl p-6 space-y-5">
          <div>
            <label className="text-sm font-medium block mb-2">Filter by topic (optional)</label>
            <select
              className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] text-[rgb(var(--text))] text-sm"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
            >
              <option value="">All topics</option>
              {topics.map((t) => (
                <option key={t.topic} value={t.topic}>
                  {t.topic} ({t.count})
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={start}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Shuffle size={16} /> Start Practicing
          </button>
        </div>
      </div>
    );
  }

  const q = questions[current];
  if (!q) return <p className="text-sm text-[rgb(var(--text-muted))]">No questions matched that filter.</p>;

  return (
    <div className="max-w-3xl mx-auto fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">Practice Mode</h1>
        <button
          onClick={bookmark}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-xs font-medium hover:border-brand-500"
        >
          <Bookmark size={14} /> Save for later
        </button>
      </div>

      <QuestionCard
        question={q}
        questionIndex={current}
        totalQuestions={questions.length}
        selectedAnswer={selected}
        onSelect={handleSelect}
        mode="practice"
        revealed={!!feedback}
        feedback={feedback}
      />

      <div className="flex items-center justify-between mt-5">
        <button
          disabled={current === 0}
          onClick={prev}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[rgb(var(--border))] text-sm font-medium disabled:opacity-40"
        >
          <ChevronLeft size={16} /> Previous
        </button>
        <button
          disabled={current === questions.length - 1}
          onClick={next}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium disabled:opacity-40"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
