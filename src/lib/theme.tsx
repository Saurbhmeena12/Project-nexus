import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface AccentTheme {
  id: string;
  name: string;
  /** Chart/gradient hexes — must mirror the --ta-/--tb- values in src/index.css. */
  primary: string;
  secondary: string;
  /** Entropy series colour (kept distinct from the primary in every theme). */
  entropy: string;
}

export const ACCENT_THEMES: AccentTheme[] = [
  { id: "quantum", name: "Quantum Teal", primary: "#2dd4bf", secondary: "#22d3ee", entropy: "#f59e0b" },
  { id: "solar", name: "Solar Amber", primary: "#f59e0b", secondary: "#fb923c", entropy: "#38bdf8" },
  { id: "ultraviolet", name: "Ultraviolet", primary: "#a78bfa", secondary: "#e879f9", entropy: "#f59e0b" },
  { id: "rose", name: "Rose Plasma", primary: "#fb7185", secondary: "#f472b6", entropy: "#2dd4bf" },
];

const STORAGE_KEY = "nexus-accent";

interface ThemeContextValue {
  theme: AccentTheme;
  themes: AccentTheme[];
  setThemeById: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: ACCENT_THEMES[0],
  themes: ACCENT_THEMES,
  setThemeById: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return ACCENT_THEMES.some((t) => t.id === saved) ? (saved as string) : "quantum";
    } catch {
      return "quantum";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.accent = themeId;
    try {
      localStorage.setItem(STORAGE_KEY, themeId);
    } catch {
      // storage unavailable (privacy mode) — theme still applies for the session
    }
  }, [themeId]);

  const setThemeById = useCallback((id: string) => setThemeId(id), []);

  const value = useMemo<ThemeContextValue>(() => {
    const theme = ACCENT_THEMES.find((t) => t.id === themeId) ?? ACCENT_THEMES[0];
    return { theme, themes: ACCENT_THEMES, setThemeById };
  }, [themeId, setThemeById]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
