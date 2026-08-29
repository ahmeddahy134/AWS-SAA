"use client";

import { useEffect, useState } from "react";
import * as store from "@/lib/store";
import { StatCard } from "@/components/StatCard";
import { Target, CheckCircle2, Clock, ListChecks, TrendingDown, TrendingUp, AlertTriangle } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar,
} from "recharts";

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [topics, setTopics] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    setSummary(store.getAnalyticsSummary());
    setTopics(store.getAnalyticsTopics());
    setServices(store.getAnalyticsServices());
  }, []);

  const progressData = (summary?.progressOverTime || []).map((p: any, idx: number) => ({
    attempt: `#${idx + 1}`,
    score: p.score,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-8 fade-in">
      <div>
        <h1 className="text-2xl font-bold mb-1">Analytics Dashboard</h1>
        <p className="text-sm text-[rgb(var(--text-muted))]">
          Your study performance at a glance — stored locally in this browser.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Questions Solved" value={summary?.totalSolved ?? "—"} icon={ListChecks} />
        <StatCard label="Accuracy" value={summary ? `${summary.accuracy}%` : "—"} icon={Target} accent="success" />
        <StatCard label="Avg. Exam Score" value={summary ? `${summary.avgScore}%` : "—"} icon={CheckCircle2} accent="brand" />
        <StatCard
          label="Avg. Time / Question"
          value={summary ? `${summary.avgTimeSec}s` : "—"}
          icon={Clock}
          accent="warning"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card rounded-2xl p-5">
          <h3 className="font-semibold text-sm mb-4">Score Progress Over Time</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" />
              <XAxis dataKey="attempt" stroke="rgb(var(--text-muted))" fontSize={12} />
              <YAxis stroke="rgb(var(--text-muted))" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--border))" }} />
              <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card rounded-2xl p-5">
          <h3 className="font-semibold text-sm mb-4">Most Missed AWS Services</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={services.slice(0, 6)}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" />
              <XAxis dataKey="service" stroke="rgb(var(--text-muted))" fontSize={11} />
              <YAxis stroke="rgb(var(--text-muted))" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--border))" }} />
              <Bar dataKey="missedCount" fill="#dc2626" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card rounded-2xl p-5">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <TrendingDown size={16} className="text-danger" /> Weakest Topics
          </h3>
          <div className="space-y-2">
            {topics?.weakest?.map((t: any) => (
              <TopicRow key={t.topic} t={t} />
            ))}
            {!topics?.weakest?.length && <EmptyNote />}
          </div>
        </div>

        <div className="card rounded-2xl p-5">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-success" /> Strongest Topics
          </h3>
          <div className="space-y-2">
            {topics?.strongest?.map((t: any) => (
              <TopicRow key={t.topic} t={t} />
            ))}
            {!topics?.strongest?.length && <EmptyNote />}
          </div>
        </div>
      </div>
    </div>
  );
}

function TopicRow({ t }: { t: any }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-36 truncate text-[rgb(var(--text-muted))]">{t.topic}</span>
      <div className="flex-1 h-2 rounded-full bg-[rgb(var(--border))]/40 overflow-hidden">
        <div className="h-full bg-brand-500" style={{ width: `${t.accuracy}%` }} />
      </div>
      <span className="w-14 text-right font-medium">{t.accuracy}%</span>
    </div>
  );
}

function EmptyNote() {
  return (
    <p className="text-sm text-[rgb(var(--text-muted))] flex items-center gap-2">
      <AlertTriangle size={14} /> Not enough data yet — complete a practice session first.
    </p>
  );
}
