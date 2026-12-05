"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileClock,
  GraduationCap,
  BookMarked,
  Search,
  Library,
  Moon,
  Sun,
  Cloud,
  UploadCloud,
  ChevronDown,
} from "lucide-react";
import { useTheme, useCategory } from "@/app/providers";
import clsx from "clsx";
import { useState } from "react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/exam", label: "Exam Mode", icon: FileClock },
  { href: "/practice", label: "Practice Mode", icon: GraduationCap },
  { href: "/study", label: "Study Mode", icon: Library },
  { href: "/search", label: "Search", icon: Search },
  { href: "/bookmarks", label: "Bookmarks", icon: BookMarked },
  { href: "/import", label: "Import Questions", icon: UploadCloud },
];

const CATEGORIES = [
  { id: "SAA-C03", label: "SAA-C03", desc: "Solutions Architect" },
  { id: "DVA-C02", label: "DVA-C02", desc: "Developer Associate" },
  { id: "SOA-C03", label: "SOA-C03", desc: "CloudOps Engineer" },
  { id: "AIF-C01", label: "AIF-C01", desc: "AI Practitioner" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { dark, toggle } = useTheme();
  const { category, setCategory } = useCategory();
  const [catOpen, setCatOpen] = useState(false);

  const activeCat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 border-r border-[rgb(var(--border))] card">
      {/* Header with category selector */}
      <div className="px-4 py-4 border-b border-[rgb(var(--border))]">
        <button
          onClick={() => setCatOpen((o) => !o)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-500/10 transition-colors group"
        >
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center flex-shrink-0">
            <Cloud className="text-white" size={18} />
          </div>
          <div className="text-left flex-1 min-w-0">
            <p className="font-semibold text-sm leading-none">{activeCat.label}</p>
            <p className="text-xs text-[rgb(var(--text-muted))] truncate">{activeCat.desc}</p>
          </div>
          <ChevronDown
            size={16}
            className={clsx(
              "text-[rgb(var(--text-muted))] transition-transform flex-shrink-0",
              catOpen && "rotate-180"
            )}
          />
        </button>

        {catOpen && (
          <div className="mt-1 mx-1 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] overflow-hidden fade-in shadow-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setCategory(cat.id); setCatOpen(false); }}
                className={clsx(
                  "w-full text-left px-4 py-3 text-sm flex items-center gap-3 transition-colors",
                  cat.id === category
                    ? "bg-brand-500/10 text-brand-500 font-semibold"
                    : "hover:bg-brand-500/5 text-[rgb(var(--text-muted))]"
                )}
              >
                <span className={clsx(
                  "h-2 w-2 rounded-full flex-shrink-0",
                  cat.id === category ? "bg-brand-500" : "bg-[rgb(var(--border))]"
                )} />
                <div>
                  <p className="font-medium">{cat.label}</p>
                  <p className="text-xs opacity-70">{cat.desc}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "bg-brand-600 text-white shadow-md shadow-brand-600/20"
                  : "text-[rgb(var(--text-muted))] hover:bg-brand-500/10 hover:text-[rgb(var(--text))]"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={toggle}
        className="mx-3 mb-5 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[rgb(var(--text-muted))] hover:bg-brand-500/10 hover:text-[rgb(var(--text))] transition-colors"
      >
        {dark ? <Sun size={18} /> : <Moon size={18} />}
        {dark ? "Light mode" : "Dark mode"}
      </button>
    </aside>
  );
}

