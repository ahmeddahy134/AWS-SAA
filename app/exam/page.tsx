"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getExamNumbers, type Question } from "@/lib/questions";
import * as store from "@/lib/store";
import { QuestionCard } from "@/components/QuestionCard";
import { QuestionPalette } from "@/components/QuestionPalette";
import { Timer } from "@/components/Timer";
import { ScoreSummary } from "@/components/ScoreSummary";
import { ChevronLeft, ChevronRight, Maximize, Send, Loader2 } from "lucide-react";
import { useCategory } from "@/app/providers";
import { getExamConfig } from "@/lib/exams";

type Phase = "setup" | "running" | "submitted";

export default function ExamPage() {
  const { category } = useCategory();
  const [phase, setPhase] = useState<Phase>("setup");
  const [examList, setExamList] = useState<{ examNumber: number; count: number }[]>([]);
  const [examNumber, setExamNumber] = useState<number | "random">(1);
  const [instantFeedback, setInstantFeedback] = useState(false);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [timeLimitSec, setTimeLimitSec] = useState(9360);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | number[]>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    setExamList(getExamNumbers(category));
  }, [category]);

  function start(mode: "exam" | "random") {
    const { session, questions: qs } = store.startSession(
      mode === "random" ? { mode: "random", size: 65, category } : { mode: "exam", examNumber: examNumber as number, category }
    );
    setSessionId(session.id);
    setQuestions(qs);
    setTimeLimitSec(session.timeLimitSec);
    setCurrent(0);
    setAnswers({});
    setFlagged(new Set());
    setResult(null);
    setPhase("running");
  }

  function selectAnswer(optionIndex: number) {
    if (!sessionId) return;
    const q = questions[current];
    const isMulti = Array.isArray(q.correctAnswer);

    if (isMulti) {
      const multiCorrect = q.correctAnswer as number[];
      const currentSelected = answers[q.id];
      let newSelected: number[] = Array.isArray(currentSelected) ? [...currentSelected] : [];
      
      if (newSelected.includes(optionIndex)) {
        newSelected = newSelected.filter(i => i !== optionIndex);
      } else {
        if (newSelected.length < multiCorrect.length) {
           newSelected.push(optionIndex);
        } else {
           newSelected.shift();
           newSelected.push(optionIndex);
        }
      }
      setAnswers((prev) => ({ ...prev, [q.id]: newSelected }));
      store.answerQuestion(sessionId, q.id, newSelected, 0);
    } else {
      setAnswers((prev) => ({ ...prev, [q.id]: optionIndex }));
      store.answerQuestion(sessionId, q.id, optionIndex, 0);
    }
  }

  function toggleFlagQ() {
    if (!sessionId) return;
    const q = questions[current];
    const next = store.toggleFlag(sessionId, q.id);
    setFlagged(new Set(next));
  }

  function handleSubmit() {
    if (!sessionId) return;
    setSubmitting(true);
    const res = store.submitSession(sessionId);
    setResult(res);
    setPhase("submitted");
    setSubmitting(false);
    setConfirmOpen(false);
  }

  useEffect(() => {
    if (phase !== "running" || !sessionId) return;
    const interval = setInterval(() => {
      store.autosaveDuration(sessionId, elapsedRef.current);
    }, 15000);
    return () => clearInterval(interval);
  }, [phase, sessionId]);

  useEffect(() => {
    if (phase !== "running") return;
    function onKey(e: KeyboardEvent) {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      const key = e.key.toLowerCase();
      const letterIdx = "abcde".indexOf(key);
      if (key.length === 1 && letterIdx >= 0 && letterIdx < (questions[current]?.options.length ?? 0)) {
        selectAnswer(letterIdx);
      } else if (key === "arrowright") {
        setCurrent((c) => Math.min(c + 1, questions.length - 1));
      } else if (key === "arrowleft") {
        setCurrent((c) => Math.max(c - 1, 0));
      } else if (key === "f") {
        toggleFlagQ();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, current, questions]);

  const paletteItems = useMemo(
    () =>
      questions.map((q, idx) => ({
        index: idx,
        answered: answers[q.id] !== undefined,
        flagged: flagged.has(q.id),
      })),
    [questions, answers, flagged]
  );

  function enterFullscreen() {
    document.documentElement.requestFullscreen?.().catch(() => {});
  }

  if (phase === "setup") {
    return (
      <div className="max-w-lg mx-auto fade-in">
        <h1 className="text-2xl font-bold mb-1">Start an Exam</h1>
        <p className="text-sm text-[rgb(var(--text-muted))] mb-6">
          Timed ({Math.round(getExamConfig(category).timeLimitSec / 60)} minutes, pass mark {getExamConfig(category).passPercent}%), with a full palette and review screen — modeled on the real Pearson VUE experience.
          Progress is saved locally in this browser.
        </p>

        <div className="card rounded-2xl p-6 space-y-5">
          <div>
            <label className="text-sm font-medium block mb-2">Choose an exam</label>
            <select
              className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] text-[rgb(var(--text))] text-sm"
              value={examNumber}
              onChange={(e) => setExamNumber(e.target.value === "random" ? "random" : Number(e.target.value))}
            >
              {examList.map((e) => (
                <option key={e.examNumber} value={e.examNumber}>
                  Exam {e.examNumber} ({e.count} questions)
                </option>
              ))}
              <option value="random">Random balanced exam</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={instantFeedback}
              onChange={(e) => setInstantFeedback(e.target.checked)}
              className="rounded border-[rgb(var(--border))] text-brand-600 focus:ring-brand-500"
            />
            <span>Show answers immediately (Practice Exam)</span>
          </label>

          <button
            onClick={() => start(examNumber === "random" ? "random" : "exam")}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-colors"
          >
            Begin Exam
          </button>
        </div>
      </div>
    );
  }

  if (phase === "submitted" && result) {
    return (
      <div className="max-w-3xl mx-auto fade-in">
        <h1 className="text-2xl font-bold mb-6">Exam Results</h1>
        <ScoreSummary result={result} />
        <button
          onClick={() => setPhase("setup")}
          className="mt-6 w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-colors"
        >
          Start Another Exam
        </button>
      </div>
    );
  }

  const q = questions[current];
  if (!q) return null;

  return (
    <div className="max-w-6xl mx-auto fade-in">
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <h1 className="text-xl font-bold">Exam in Progress</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={enterFullscreen}
            className="p-2.5 rounded-xl border border-[rgb(var(--border))] hover:border-brand-500"
            title="Fullscreen"
          >
            <Maximize size={16} />
          </button>
          <Timer timeLimitSec={timeLimitSec} onTick={(e) => (elapsedRef.current = e)} onExpire={handleSubmit} />
          <button
            onClick={() => setConfirmOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-danger text-white text-sm font-semibold hover:bg-danger/90"
          >
            <Send size={15} /> Submit Exam
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr_280px] gap-6">
        <div>
          <QuestionCard
            question={q}
            questionIndex={current}
            totalQuestions={questions.length}
            selectedAnswer={answers[q.id] ?? null}
            onSelect={selectAnswer}
            mode="exam"
            flagged={flagged.has(q.id)}
            onToggleFlag={toggleFlagQ}
            revealed={instantFeedback && answers[q.id] !== undefined}
            feedback={
              instantFeedback && answers[q.id] !== undefined
                ? (() => {
                    const sel = answers[q.id];
                    let isCorrect: boolean;
                    if (Array.isArray(q.correctAnswer)) {
                      isCorrect = Array.isArray(sel) &&
                        sel.length === q.correctAnswer.length &&
                        sel.every(a => (q.correctAnswer as number[]).includes(a));
                    } else {
                      isCorrect = sel === q.correctAnswer;
                    }
                    return { isCorrect, correctAnswer: q.correctAnswer };
                  })()
                : undefined
            }
          />

          <div className="flex items-center justify-between mt-5">
            <button
              disabled={current === 0}
              onClick={() => setCurrent((c) => c - 1)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[rgb(var(--border))] text-sm font-medium disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              disabled={current === questions.length - 1}
              onClick={() => setCurrent((c) => c + 1)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <QuestionPalette items={paletteItems} currentIndex={current} onNavigate={setCurrent} />
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="card rounded-2xl p-6 max-w-sm w-full fade-in">
            <h3 className="font-bold text-lg mb-2">Submit exam?</h3>
            <p className="text-sm text-[rgb(var(--text-muted))] mb-5">
              You've answered {paletteItems.filter((p) => p.answered).length} of {questions.length} questions.
              This action can't be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-[rgb(var(--border))] text-sm font-medium"
              >
                Keep working
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl bg-danger text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 size={14} className="animate-spin" />}
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
