"use client";

import { useRef, useState } from "react";
import { parseQuestions, type RawQuestion } from "@/lib/services/parser";
import { saveCustomQuestions, clearCustomQuestions, getAllQuestions } from "@/lib/questions";
import { resetAllProgress } from "@/lib/store";
import { UploadCloud, CheckCircle2, AlertTriangle, Trash2 } from "lucide-react";

export default function ImportPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<{ imported: number; skipped: number; generated: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [totalQuestions, setTotalQuestions] = useState(getAllQuestions().length);

  async function handleFile(file: File) {
    setError(null);
    setResult(null);
    try {
      const text = await file.text();
      const parsedBody = JSON.parse(text);
      const raw: unknown[] = Array.isArray(parsedBody) ? parsedBody : [parsedBody];

      const { normalized, errors, generatedExplanationCount } = parseQuestions(raw as RawQuestion[], {
        examSize: 65,
        startingExamNumber: 100, // keep imported sets out of the way of the bundled exam numbers
      });

      const toSave = normalized.map((n, idx) => ({
        id: n.externalId || `imported-${Date.now()}-${idx}`,
        examNumber: n.examNumber,
        questionNumber: n.questionNumber,
        question: n.question,
        options: JSON.parse(n.options),
        correctAnswer: n.correctAnswer,
        explanation: n.explanation,
        whyOthersWrong: JSON.parse(n.whyOthersWrong),
        topic: n.topic,
        category: n.category,
        difficulty: n.difficulty as any,
        awsServices: JSON.parse(n.awsServices),
        tags: JSON.parse(n.tags),
        examTip: n.examTip,
        memoryTrick: n.memoryTrick,
        imageUrl: n.imageUrl,
        diagramMermaid: n.diagramMermaid,
        codeSnippet: n.codeSnippet,
        estimatedFrequency: n.estimatedFrequency,
        source: n.source,
      }));

      saveCustomQuestions(toSave);
      setResult({ imported: toSave.length, skipped: errors.length, generated: generatedExplanationCount });
      setTotalQuestions(getAllQuestions().length);
    } catch (e: any) {
      setError(e.message || "Could not parse that file as JSON.");
    }
  }

  function handleClear() {
    clearCustomQuestions();
    setTotalQuestions(getAllQuestions().length);
    setResult(null);
  }

  function handleResetProgress() {
    if (confirm("This clears all exam history, bookmarks, and analytics stored in this browser. Continue?")) {
      resetAllProgress();
      alert("Progress reset.");
    }
  }

  return (
    <div className="max-w-lg mx-auto fade-in">
      <h1 className="text-2xl font-bold mb-1">Import Questions</h1>
      <p className="text-sm text-[rgb(var(--text-muted))] mb-6">
        Upload your own JSON question set. Everything runs in your browser — nothing is sent to a server. Imported
        questions are saved to this browser's local storage alongside the bundled set ({totalQuestions} question(s)
        currently available).
      </p>

      <div
        className="card rounded-2xl p-8 text-center border-dashed cursor-pointer hover:border-brand-500 transition-colors"
        onClick={() => fileRef.current?.click()}
      >
        <UploadCloud size={28} className="mx-auto mb-3 text-brand-500" />
        <p className="text-sm font-medium">Click to choose a .json file</p>
        <p className="text-xs text-[rgb(var(--text-muted))] mt-1">
          Array of questions — see lib/services/parser.ts for the expected shape.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </div>

      {result && (
        <div className="mt-4 card rounded-2xl p-4 flex gap-3">
          <CheckCircle2 size={18} className="text-success flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Imported {result.imported} question(s).</p>
            {result.skipped > 0 && <p className="text-[rgb(var(--text-muted))]">{result.skipped} skipped (validation errors).</p>}
            {result.generated > 0 && (
              <p className="text-[rgb(var(--text-muted))]">
                {result.generated} explanation(s) were auto-generated as placeholders — review before studying from
                them.
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 card rounded-2xl p-4 flex gap-3 border-danger/40">
          <AlertTriangle size={18} className="text-danger flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="mt-8 space-y-3">
        <button
          onClick={handleClear}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[rgb(var(--border))] text-sm font-medium hover:border-danger hover:text-danger"
        >
          <Trash2 size={15} /> Clear imported questions
        </button>
        <button
          onClick={handleResetProgress}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[rgb(var(--border))] text-sm font-medium hover:border-danger hover:text-danger"
        >
          <Trash2 size={15} /> Reset all exam history &amp; bookmarks
        </button>
      </div>
    </div>
  );
}
