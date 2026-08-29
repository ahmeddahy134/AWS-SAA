"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

// ---------- Theme ----------
interface ThemeCtx {
  dark: boolean;
  toggle: () => void;
}
const ThemeContext = createContext<ThemeCtx>({ dark: false, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    if (stored) setDark(stored === "dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const value = useMemo(() => ({ dark, toggle: () => setDark((d) => !d) }), [dark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// ---------- Category ----------
interface CategoryCtx {
  category: string;
  setCategory: (c: string) => void;
}
const CategoryContext = createContext<CategoryCtx>({ category: "SAA-C03", setCategory: () => {} });
export const useCategory = () => useContext(CategoryContext);

function CategoryProvider({ children }: { children: React.ReactNode }) {
  const [category, setCategoryState] = useState("SAA-C03");

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("saa:selectedCategory") : null;
    if (stored) {
      try { setCategoryState(JSON.parse(stored)); } catch { /* keep default */ }
    }
  }, []);

  function setCategory(c: string) {
    setCategoryState(c);
    if (typeof window !== "undefined") {
      localStorage.setItem("saa:selectedCategory", JSON.stringify(c));
    }
  }

  const value = useMemo(() => ({ category, setCategory }), [category]);
  return <CategoryContext.Provider value={value}>{children}</CategoryContext.Provider>;
}

// ---------- Root ----------
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <CategoryProvider>{children}</CategoryProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

