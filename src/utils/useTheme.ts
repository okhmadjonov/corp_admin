import { useCallback, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "admin-theme-v2"; // v2: eski saqlangan tanlov e'tiborsiz, hamma yorug' temadan boshlaydi

function current(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/** Yorug'/qorong'i tema. Standart — yorug' (index.html dagi skript qo'yadi). */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(current);

  const setTheme = useCallback((value: Theme) => {
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // private rejim — faqat shu sessiya uchun
    }
    setThemeState(value);
  }, []);

  const toggle = useCallback(() => setTheme(current() === "dark" ? "light" : "dark"), [setTheme]);

  return { theme, setTheme, toggle };
}

/** localStorage'dan xavfsiz o'qish/yozish (yig'ilgan menyu kabi kichik sozlamalar uchun) */
export const prefs = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // e'tiborsiz
    }
  },
};
