import { create } from 'zustand';

const STORAGE_KEY = 'projecthub-theme';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  // Dark is the primary, fully-designed theme — it's the default even if
  // the OS prefers light, matching the spec ("dark is primary, not a fallback").
  return 'dark';
}

function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
}

const useThemeStore = create((set, get) => ({
  theme: getInitialTheme(),

  setTheme: (theme) => {
    applyTheme(theme);
    window.localStorage.setItem(STORAGE_KEY, theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  // Call once on app boot to sync the DOM attribute with the stored/initial theme.
  initTheme: () => {
    applyTheme(get().theme);
  },
}));

export default useThemeStore;
