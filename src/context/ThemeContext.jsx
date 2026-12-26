import { createContext, useCallback, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    let saved = "A";
    try {
      saved = window.localStorage.getItem("remindme-theme") || "A";
    } catch {
      // Continue with the default blue theme when browser storage is unavailable.
    }
    return saved === "B" ? "B" : "A";
  });
  const [themeLocked, setThemeLocked] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("remindme-theme", theme);
    } catch {
      // The in-memory theme still works when browser storage is unavailable.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    if (themeLocked) return;
    setTheme((current) => (current === "A" ? "B" : "A"));
  }, [themeLocked]);

  const setAccountTheme = useCallback((accountTheme, authenticated) => {
    setThemeLocked(Boolean(authenticated));
    if (!authenticated) return;
    if (accountTheme === "A" || accountTheme === "B") setTheme(accountTheme);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, setAccountTheme, canSwitchTheme: !themeLocked }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return context;
}
