import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AccentPreset, ThemeMode } from '../types/subpulse';

export interface ThemePreferences {
  theme: ThemeMode;
  accent: AccentPreset;
  highContrast: boolean;
  reduceTransparency: boolean;
}

interface ThemeContextValue extends ThemePreferences {
  resolvedTheme: 'dark' | 'light';
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: AccentPreset) => void;
  setHighContrast: (enabled: boolean) => void;
  setReduceTransparency: (enabled: boolean) => void;
}

const STORAGE_KEY = 'subpulse_theme_prefs_v1';

export const ACCENT_PRESETS: Array<{ id: AccentPreset; label: string; swatch: string }> = [
  { id: 'indigo', label: 'Indigo', swatch: '#7C8CFF' },
  { id: 'emerald', label: 'Emerald', swatch: '#34D399' },
  { id: 'rose', label: 'Rose', swatch: '#FB7185' },
  { id: 'amber', label: 'Amber', swatch: '#FBBF24' },
  { id: 'sky', label: 'Sky', swatch: '#38BDF8' },
  { id: 'violet', label: 'Violet', swatch: '#A78BFA' },
];

const DEFAULT_PREFS: ThemePreferences = {
  theme: 'dark',
  accent: 'indigo',
  highContrast: false,
  reduceTransparency: false,
};

function readInitialPrefs(): ThemePreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<ThemePreferences>;
    return {
      theme: parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system' ? parsed.theme : 'dark',
      accent: ACCENT_PRESETS.some((p) => p.id === parsed.accent) ? (parsed.accent as AccentPreset) : 'indigo',
      highContrast: Boolean(parsed.highContrast),
      reduceTransparency: Boolean(parsed.reduceTransparency),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<ThemePreferences>(readInitialPrefs);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const resolvedTheme: 'dark' | 'light' = useMemo(() => {
    if (prefs.theme === 'system') return systemPrefersDark ? 'dark' : 'light';
    return prefs.theme;
  }, [prefs.theme, systemPrefersDark]);

  // Enable smooth 200ms theme transitions only after initial paint
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      document.documentElement.classList.add('theme-transition');
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Apply attributes & meta theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.accent = prefs.accent;
    root.dataset.highContrast = prefs.highContrast ? 'true' : 'false';
    root.dataset.reduceTransparency = prefs.reduceTransparency ? 'true' : 'false';
    root.style.colorScheme = resolvedTheme;

    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', resolvedTheme === 'dark' ? '#0B0D12' : '#F6F7FB');
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs, resolvedTheme]);

  const setTheme = useCallback((theme: ThemeMode) => setPrefs((p) => ({ ...p, theme })), []);
  const setAccent = useCallback((accent: AccentPreset) => setPrefs((p) => ({ ...p, accent })), []);
  const setHighContrast = useCallback(
    (highContrast: boolean) => setPrefs((p) => ({ ...p, highContrast })),
    []
  );
  const setReduceTransparency = useCallback(
    (reduceTransparency: boolean) => setPrefs((p) => ({ ...p, reduceTransparency })),
    []
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      ...prefs,
      resolvedTheme,
      setTheme,
      setAccent,
      setHighContrast,
      setReduceTransparency,
    }),
    [prefs, resolvedTheme, setTheme, setAccent, setHighContrast, setReduceTransparency]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
