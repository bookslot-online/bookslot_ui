"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useHydrated } from "@/lib/hydration/useHydrated";

type Theme = "light" | "dark" | "system";

type ThemeContextValue = {
  theme?: string;
  resolvedTheme?: "light" | "dark";
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  setTheme: () => {},
});

const STORAGE_KEY = "theme";

function readStoredTheme(defaultTheme: Theme): Theme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    /* localStorage blocked */
  }
  return defaultTheme;
}

function resolveTheme(theme: Theme): "light" | "dark" {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return theme;
}

function applyThemeClass(resolved: "light" | "dark") {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
}

export function AppThemeProvider({
  children,
  defaultTheme = "system",
}: {
  children: ReactNode;
  defaultTheme?: Theme;
}) {
  const [theme, setThemeState] = useState<string | undefined>(undefined);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark" | undefined>(undefined);

  useEffect(() => {
    const stored = readStoredTheme(defaultTheme);
    const resolved = resolveTheme(stored);
    setThemeState(stored);
    setResolvedTheme(resolved);
    applyThemeClass(resolved);
  }, [defaultTheme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* localStorage blocked */
    }
    const resolved = resolveTheme(next);
    setResolvedTheme(resolved);
    applyThemeClass(resolved);
  }, []);

  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const resolved = resolveTheme("system");
      setResolvedTheme(resolved);
      applyThemeClass(resolved);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>{children}</ThemeContext.Provider>
  );
}

/** API compatible with next-themes `useTheme` for light/dark toggles. */
export function useTheme() {
  return useContext(ThemeContext);
}

/**
 * Theme class for native `<dialog>` (top layer needs its own `dark`/`light`).
 * Empty on SSR and the hydration pass so it cannot mismatch bootstrap HTML.
 */
export function useDialogThemeClass(): string {
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();
  if (!hydrated || !resolvedTheme) return "";
  return resolvedTheme;
}
