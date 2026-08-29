import { CheckCircle2, XCircle, MinusCircle, Trophy } from "lucide-react";
import clsx from "clsx";

export function ScoreSummary({ result }: { result: any }) {
  return (
    <div className="space-y-6">
      <div
        className={clsx(
          "card rounded-2xl p-8 text-center",
          result.passed ? "border-success/40" : "border-danger/40"
        )}
      >
        <Trophy size={40} className={clsx("mx-auto mb-3", result.passed ? "text-success" : "text-danger")} />
        <p className="text-4xl font-extrabold mb-1">{result.score}%</p>
        <p
          className={clsx(
            "inline-block px-3 py-1 rounded-full text-sm font-bold mt-2",
            result.passed ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
          )}
        >
          {result.passed ? "PASS" : "FAIL"}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card rounded-2xl p-4 text-center">
          <CheckCircle2 className="mx-auto text-success mb-1" size={20} />
          <p className="text-xl font-bold">{result.correct}</p>
          <p className="text-xs text-[rgb(var(--text-muted))]">Correct</p>
        </div>
        <div className="card rounded-2xl p-4 text-center">
          <XCircle className="mx-auto text-danger mb-1" size={20} />
          <p className="text-xl font-bold">{result.incorrect}</p>
          <p className="text-xs text-[rgb(var(--text-muted))]">Incorrect</p>
        </div>
        <div className="card rounded-2xl p-4 text-center">
          <MinusCircle className="mx-auto text-[rgb(var(--text-muted))] mb-1" size={20} />
          <p className="text-xl font-bold">{result.skipped}</p>
          <p className="text-xs text-[rgb(var(--text-muted))]">Skipped</p>
        </div>
      </div>

      <div className="card rounded-2xl p-5">
        <h3 className="font-semibold mb-3 text-sm">Topic Breakdown</h3>
        <div className="space-y-2">
          {Object.entries(result.topicBreakdown || {}).map(([topic, v]: any) => (
            <div key={topic} className="flex items-center gap-3 text-sm">
              <span className="w-40 truncate text-[rgb(var(--text-muted))]">{topic}</span>
              <div className="flex-1 h-2 rounded-full bg-[rgb(var(--border))]/40 overflow-hidden">
                <div
                  className="h-full bg-brand-500"
                  style={{ width: `${(v.correct / v.total) * 100}%` }}
                />
              </div>
              <span className="w-14 text-right font-medium">
                {v.correct}/{v.total}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
