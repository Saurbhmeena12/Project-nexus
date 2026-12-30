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
  { id: "ocean", name: "Ocean Depth", primary: "#38bdf8", secondary: "#818cf8", entropy: "#f59e0b" },
  { id: "verdant", name: "Verdant", primary: "#34d399", secondary: "#a3e635", entropy: "#f59e0b" },
];

const STORAGE_KEY = "nexus-accent";
const CUSTOM_STORAGE_KEY = "nexus-accent-custom";

/* ---- colour helpers for deriving shades + a harmonious secondary ---- */

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const part = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

/** Mix a hex colour toward white (amount 0..1) or black (negative). */
function mix(hex: string, target: "ffffff" | "000000", amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const t = target === "ffffff" ? [255, 255, 255] : [0, 0, 0];
  return rgbToHex(r + (t[0] - r) * amount, g + (t[1] - g) * amount, b + (t[2] - b) * amount);
}

/** Rotate a hex colour's hue by degrees (used to derive the secondary). */
function rotateHue(hex: string, degrees: number): string {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const l = max - d / 2;
  const hue = (h + degrees) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  const [rr, gg, bb] =
    hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x]
    : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex((rr + m) * 255, (gg + m) * 255, (bb + m) * 255);
}

const VARS = ["--ta-200", "--ta-300", "--ta-400", "--ta-500", "--tb-300", "--tb-400", "--tb-500"];

interface ThemeContextValue {
  theme: AccentTheme;
  themes: AccentTheme[];
  setThemeById: (id: string) => void;
  customHex: string;
  setCustomColor: (hex: string) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: ACCENT_THEMES[0],
  themes: ACCENT_THEMES,
  setThemeById: () => {},
  customHex: "#2dd4bf",
  setCustomColor: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [customHex, setCustomHex] = useState<string>(() => {
    try {
      return localStorage.getItem(CUSTOM_STORAGE_KEY) || "#2dd4bf";
    } catch {
      return "#2dd4bf";
    }
  });

  const [themeId, setThemeId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "custom") return "custom";
      return ACCENT_THEMES.some((t) => t.id === saved) ? (saved as string) : "quantum";
    } catch {
      return "quantum";
    }
  });

  const theme = useMemo<AccentTheme>(() => {
    if (themeId === "custom") {
      return {
        id: "custom",
        name: "Custom Colour",
        primary: customHex,
        secondary: rotateHue(customHex, 140),
        entropy: "#f59e0b",
      };
    }
    return ACCENT_THEMES.find((t) => t.id === themeId) ?? ACCENT_THEMES[0];
  }, [themeId, customHex]);

  useEffect(() => {
    const root = document.documentElement;
    if (themeId === "custom") {
      // Inline custom-property overrides win over the [data-accent] rules.
      const shades: Record<string, string> = {
        "--ta-200": mix(theme.primary, "ffffff", 0.68),
        "--ta-300": mix(theme.primary, "ffffff", 0.38),
        "--ta-400": theme.primary,
        "--ta-500": mix(theme.primary, "000000", 0.16),
        "--tb-300": mix(theme.secondary, "ffffff", 0.38),
        "--tb-400": theme.secondary,
        "--tb-500": mix(theme.secondary, "000000", 0.16),
      };
      for (const [name, value] of Object.entries(shades)) root.style.setProperty(name, value);
      root.dataset.accent = "quantum"; // fallback under the inline vars
    } else {
      for (const name of VARS) root.style.removeProperty(name);
      root.dataset.accent = themeId;
    }
    try {
      localStorage.setItem(STORAGE_KEY, themeId);
    } catch {
      // storage unavailable (privacy mode) — theme still applies for the session
    }
  }, [themeId, theme]);

  const setThemeById = useCallback((id: string) => setThemeId(id), []);
  const setCustomColor = useCallback((hex: string) => {
    setCustomHex(hex);
    setThemeId("custom");
    try {
      localStorage.setItem(CUSTOM_STORAGE_KEY, hex);
    } catch {
      // ignore — session-only custom colour
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, themes: ACCENT_THEMES, setThemeById, customHex, setCustomColor }),
    [theme, setThemeById, customHex, setCustomColor],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
