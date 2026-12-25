import { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'dialmitra_theme_preferences';
const ACCENTS = {
  Indigo: { 50: '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe', 300: '#a5b4fc', 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca', 800: '#3730a3', 900: '#312e81', darkTint: '#252744', darkBorder: '#41436e' },
  Purple: { 50: '#faf5ff', 100: '#f3e8ff', 200: '#e9d5ff', 300: '#d8b4fe', 400: '#c084fc', 500: '#a855f7', 600: '#9333ea', 700: '#7e22ce', 800: '#6b21a8', 900: '#581c87', darkTint: '#30253f', darkBorder: '#573c71' },
  Emerald: { 50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0', 300: '#6ee7b7', 400: '#34d399', 500: '#10b981', 600: '#059669', 700: '#047857', 800: '#065f46', 900: '#064e3b', darkTint: '#1f3736', darkBorder: '#315b51' },
  Rose: { 50: '#fff1f2', 100: '#ffe4e6', 200: '#fecdd3', 300: '#fda4af', 400: '#fb7185', 500: '#f43f5e', 600: '#e11d48', 700: '#be123c', 800: '#9f1239', 900: '#881337', darkTint: '#382531', darkBorder: '#613847' },
  Orange: { 50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#fb923c', 500: '#f97316', 600: '#ea580c', 700: '#c2410c', 800: '#9a3412', 900: '#7c2d12', darkTint: '#382b24', darkBorder: '#68452f' },
};

function readPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      theme: ['light', 'dark'].includes(stored.theme) ? stored.theme : 'light',
      accent: Object.hasOwn(ACCENTS, stored.accent) ? stored.accent : 'Indigo',
    };
  } catch {
    return { theme: 'light', accent: 'Indigo' };
  }
}

function applyPreferences({ theme, accent }) {
  const root = document.documentElement;
  const colors = ACCENTS[accent];
  root.dataset.theme = theme;
  root.dataset.accent = accent.toLowerCase();
  root.style.setProperty('--accent-color', colors[600]);
  root.style.setProperty('--accent-strong', colors[700]);
  root.style.setProperty('--accent-stronger', colors[800]);
  root.style.setProperty('--accent-soft', colors[200]);
  root.style.setProperty('--accent-tint-dark', colors.darkTint);
  root.style.setProperty('--accent-border-dark', colors.darkBorder);
  Object.entries(colors).forEach(([shade, value]) => {
    if (/^\d+$/.test(shade)) root.style.setProperty(`--color-indigo-${shade}`, value);
  });
}

export function ThemeProvider({ children }) {
  const [preferences, setPreferences] = useState(readPreferences);

  useLayoutEffect(() => {
    applyPreferences(preferences);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences]);

  const value = useMemo(() => ({
    ...preferences,
    accents: Object.keys(ACCENTS),
    setTheme: (theme) => setPreferences((current) => ({ ...current, theme })),
    setAccent: (accent) => setPreferences((current) => ({ ...current, accent })),
  }), [preferences]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}
