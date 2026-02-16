import React from "react";

type Theme = "dark" | "light" | "system";

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: "dark" | "light";
}

const ThemeProviderContext = React.createContext<ThemeProviderState | undefined>(undefined);

const STORAGE_KEY = "curlyprompt.theme";

function getSystemTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  initialTheme,
  onThemeChange,
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
  /** When provided (e.g. from app settings), used as initial theme and synced when it changes. */
  initialTheme?: Theme;
  /** Called when theme changes so parent can persist to global settings. */
  onThemeChange?: (theme: Theme) => void;
}) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    if (typeof window === "undefined") return initialTheme ?? defaultTheme;
    // When initialTheme is provided, app settings (local storage / sync) are the source of truth.
    if (initialTheme !== undefined) return initialTheme;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "dark" || stored === "light" || stored === "system") return stored;
    } catch {
      // localStorage may not be available
    }
    return defaultTheme;
  });

  React.useEffect(() => {
    if (initialTheme !== undefined && initialTheme !== theme) setThemeState(initialTheme);
  }, [initialTheme]);

  const resolvedTheme = theme === "system" ? getSystemTheme() : theme;

  React.useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolvedTheme);
  }, [resolvedTheme]);

  React.useEffect(() => {
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => {
        const root = window.document.documentElement;
        root.classList.remove("light", "dark");
        root.classList.add(getSystemTheme());
      };
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme]);

  const setTheme = React.useCallback(
    (newTheme: Theme) => {
      setThemeState(newTheme);
      // When onThemeChange is provided, the app persists theme via settings (local storage / sync).
      // Only write to our own key when no callback (standalone usage).
      if (!onThemeChange) {
        try {
          localStorage.setItem(STORAGE_KEY, newTheme);
        } catch {
          // localStorage may not be available
        }
      }
      onThemeChange?.(newTheme);
    },
    [onThemeChange],
  );

  const value = React.useMemo(
    () => ({ theme, setTheme, resolvedTheme }),
    [theme, setTheme, resolvedTheme],
  );

  return <ThemeProviderContext.Provider value={value}>{children}</ThemeProviderContext.Provider>;
}

export function useTheme() {
  const context = React.useContext(ThemeProviderContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
