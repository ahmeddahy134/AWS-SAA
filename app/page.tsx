"use client";

import Link from "next/link";
import { FileClock, GraduationCap, Library, LayoutDashboard, ArrowRight, Zap } from "lucide-react";
import { useCategory } from "@/app/providers";
import { getAllQuestions } from "@/lib/questions";
import { useMemo } from "react";

const CARDS = [
  {
    href: "/exam",
    title: "Exam Mode",
    desc: "Timed, 65-question simulation with a full palette, flagging, and a Pearson-VUE-style review screen.",
    icon: FileClock,
    gradient: "from-blue-500/20 to-cyan-500/20",
    iconBg: "from-blue-500 to-cyan-500",
  },
  {
    href: "/practice",
    title: "Practice Mode",
    desc: "Instant feedback after every answer, with full explanations, exam tips, and memory tricks.",
    icon: GraduationCap,
    gradient: "from-violet-500/20 to-purple-500/20",
    iconBg: "from-violet-500 to-purple-500",
  },
  {
    href: "/study",
    title: "Study Mode",
    desc: "Browse question banks by topic, with comparison tables and architecture notes.",
    icon: Library,
    gradient: "from-emerald-500/20 to-teal-500/20",
    iconBg: "from-emerald-500 to-teal-500",
  },
  {
    href: "/dashboard",
    title: "Analytics Dashboard",
    desc: "Track accuracy, weak topics, missed services, and progress over time.",
    icon: LayoutDashboard,
    gradient: "from-amber-500/20 to-orange-500/20",
    iconBg: "from-amber-500 to-orange-500",
  },
];

const CATEGORY_META: Record<string, { title: string; badge: string; color: string }> = {
  "SAA-C03": {
    title: "AWS Solutions Architect Associate",
    badge: "SAA-C03",
    color: "from-blue-600 to-indigo-600",
  },
  "DVA-C02": {
    title: "AWS Developer Associate",
    badge: "DVA-C02",
    color: "from-emerald-600 to-teal-600",
  },
  "SOA-C03": {
    title: "AWS CloudOps Engineer Associate",
    badge: "SOA-C03",
    color: "from-orange-600 to-amber-600",
  },
  "AIF-C01": {
    title: "AWS Certified AI Practitioner",
    badge: "AIF-C01",
    color: "from-fuchsia-600 to-purple-600",
  },
};

export default function Home() {
  const { category } = useCategory();
  const meta = CATEGORY_META[category] || CATEGORY_META["SAA-C03"];

  const questionCount = useMemo(() => {
    return getAllQuestions().filter((q) => q.category === category).length;
  }, [category]);

  return (
    <div className="max-w-5xl mx-auto fade-in">
      {/* Hero */}
      <div className="relative mb-10 overflow-hidden rounded-2xl border border-[rgb(var(--border))]">
        <div className={`absolute inset-0 bg-gradient-to-br ${meta.color} opacity-10`} />
        <div className="absolute inset-0 bg-[rgb(var(--surface))]/80 backdrop-blur-xl" />
        <div className="relative px-8 py-10 md:py-14">
          <div className="flex items-center gap-3 mb-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${meta.color} text-white shadow-lg`}>
              <Zap size={12} />
              {meta.badge}
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-medium border border-[rgb(var(--border))] text-[rgb(var(--text-muted))]">
              {questionCount} questions
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight">
            {meta.title}
          </h1>
          <p className="text-[rgb(var(--text-muted))] max-w-xl leading-relaxed">
            A premium, self-hosted practice platform. Switch exams from the sidebar to study for a different certification.
          </p>
        </div>
      </div>

      {/* Cards */}
      <div className="grid sm:grid-cols-2 gap-5">
        {CARDS.map(({ href, title, desc, icon: Icon, gradient, iconBg }, i) => (
          <Link
            key={href}
            href={href}
            className="group relative overflow-hidden card rounded-2xl p-6 hover:border-brand-500/60 transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/5 hover:-translate-y-0.5"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
            <div className="relative">
              <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${iconBg} flex items-center justify-center mb-4 shadow-lg`}>
                <Icon size={20} className="text-white" />
              </div>
              <h3 className="font-semibold text-lg mb-1.5 flex items-center gap-2">
                {title}
                <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" />
              </h3>
              <p className="text-sm text-[rgb(var(--text-muted))] leading-relaxed">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

