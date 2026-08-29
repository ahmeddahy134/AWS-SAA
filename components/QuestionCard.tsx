"use client";

import { useState } from "react";
import clsx from "clsx";
import { CheckCircle2, XCircle, Lightbulb, Brain, Flag } from "lucide-react";
import type { Question } from "@/lib/questions";

interface Props {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  selectedAnswer: number | number[] | null;
  onSelect: (optionIndex: number) => void;
  mode: "exam" | "practice" | "study";
  revealed?: boolean; // practice mode: has the user submitted this question's answer?
  feedback?: { isCorrect: boolean; correctAnswer: number | number[] } | null;
  flagged?: boolean;
  onToggleFlag?: () => void;
}

const difficultyColor: Record<string, string> = {
  Easy: "text-success bg-success/10",
  Medium: "text-warning bg-warning/10",
  Hard: "text-danger bg-danger/10",
};

export function QuestionCard({
  question,
  questionIndex,
  totalQuestions,
  selectedAnswer,
  onSelect,
  mode,
  revealed,
  feedback,
  flagged,
  onToggleFlag,
}: Props) {
  const [showExplanation, setShowExplanation] = useState(mode === "study");

  return (
    <div className="card rounded-2xl p-6 md:p-8 fade-in">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-500 font-semibold">
            Question {questionIndex + 1} of {totalQuestions}
          </span>
          <span className={clsx("px-2.5 py-1 rounded-full font-semibold", difficultyColor[question.difficulty])}>
            {question.difficulty}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[rgb(var(--border))]/40 text-[rgb(var(--text-muted))] font-semibold">
            {question.topic}
          </span>
        </div>
        {onToggleFlag && (
          <button
            onClick={onToggleFlag}
            className={clsx(
              "flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors",
              flagged
                ? "border-warning text-warning bg-warning/10"
                : "border-[rgb(var(--border))] text-[rgb(var(--text-muted))] hover:text-warning"
            )}
          >
            <Flag size={14} className={flagged ? "fill-warning" : ""} />
            {flagged ? "Flagged" : "Flag for review"}
          </button>
        )}
      </div>

      <p className="text-base md:text-lg leading-relaxed mb-6 whitespace-pre-line">{question.question}</p>

      {question.codeSnippet && (
        <pre className="mb-6 p-4 rounded-xl bg-black/80 text-emerald-300 text-sm overflow-x-auto">
          <code>{question.codeSnippet}</code>
        </pre>
      )}

      {Array.isArray(question.correctAnswer) && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-500 text-xs font-semibold inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          Select {question.correctAnswer.length} answers
        </div>
      )}

      <div className="space-y-3">
        {question.options.map((option, idx) => {
          const isSelected = Array.isArray(selectedAnswer)
            ? selectedAnswer.includes(idx)
            : selectedAnswer === idx;
          const isCorrectOption = feedback && (Array.isArray(feedback.correctAnswer) ? feedback.correctAnswer.includes(idx) : idx === feedback.correctAnswer);
          const isWrongSelected = feedback && isSelected && !isCorrectOption;

          return (
            <button
              key={idx}
              disabled={mode === "practice" && revealed}
              onClick={() => onSelect(idx)}
              className={clsx(
                "w-full text-left px-4 py-3.5 rounded-xl border text-sm md:text-base transition-colors flex items-start gap-3",
                !feedback && isSelected && "border-brand-500 bg-brand-500/10",
                !feedback && !isSelected && "border-[rgb(var(--border))] hover:border-brand-400",
                feedback && isCorrectOption && "border-success bg-success/10",
                feedback && isWrongSelected && "border-danger bg-danger/10",
                feedback && !isCorrectOption && !isWrongSelected && "border-[rgb(var(--border))] opacity-60"
              )}
            >
              <span className={clsx(
                "flex-shrink-0 h-6 w-6 border border-current flex items-center justify-center text-xs font-bold",
                Array.isArray(question.correctAnswer) ? "rounded-md" : "rounded-full"
              )}>
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="flex-1">{option}</span>
              {feedback && isCorrectOption && <CheckCircle2 size={20} className="text-success flex-shrink-0" />}
              {feedback && isWrongSelected && <XCircle size={20} className="text-danger flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      {mode === "practice" && revealed && feedback && (
        <div className="mt-6 space-y-4 fade-in">
          <div
            className={clsx(
              "flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm",
              feedback.isCorrect ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
            )}
          >
            {feedback.isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            {feedback.isCorrect ? "Correct!" : "Incorrect"}
          </div>

          {question.explanation && (
            <div className="p-4 rounded-xl bg-[rgb(var(--border))]/20">
              <p className="text-sm font-semibold mb-1.5">Explanation</p>
              <p className="text-sm text-[rgb(var(--text-muted))] leading-relaxed">{question.explanation}</p>
            </div>
          )}

          {question.whyOthersWrong && question.whyOthersWrong.some(Boolean) && (
            <div className="p-4 rounded-xl bg-[rgb(var(--border))]/20">
              <p className="text-sm font-semibold mb-2">Why the other choices are wrong</p>
              <ul className="space-y-1.5">
                {question.whyOthersWrong.map((why, idx) =>
                  why ? (
                    <li key={idx} className="text-sm text-[rgb(var(--text-muted))] flex gap-2">
                      <span className="font-bold">{String.fromCharCode(65 + idx)}.</span> {why}
                    </li>
                  ) : null
                )}
              </ul>
            </div>
          )}

          {question.examTip && (
            <div className="p-4 rounded-xl bg-brand-500/10 flex gap-3">
              <Lightbulb size={18} className="text-brand-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-brand-500 mb-1">Exam Tip</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">{question.examTip}</p>
              </div>
            </div>
          )}

          {question.memoryTrick && (
            <div className="p-4 rounded-xl bg-warning/10 flex gap-3">
              <Brain size={18} className="text-warning flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-warning mb-1">Memory Trick</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">{question.memoryTrick}</p>
              </div>
            </div>
          )}

          {question.awsServices.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {question.awsServices.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-full bg-[rgb(var(--border))]/40 text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
