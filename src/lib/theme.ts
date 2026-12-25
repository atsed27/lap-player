import { useLayoutEffect, useState } from "react";

export type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "lap-player.theme";

function readTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);
  const [isDark, setIsDark] = useState(false);

  useLayoutEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme);

    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && systemDark.matches);
      document.documentElement.classList.toggle("dark", dark);
      setIsDark(dark);
    };

    apply();
    systemDark.addEventListener("change", apply);
    return () => systemDark.removeEventListener("change", apply);
  }, [theme]);

  return { theme, setTheme, isDark };
}
