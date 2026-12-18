import { useEffect, useState } from "react";

type Theme = "dark" | "light";

function getSavedTheme(): Theme {
  try {
    return localStorage.getItem("app-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getSavedTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("app-theme", theme);
    } catch {
      // The theme still works for the current page if storage is unavailable.
    }
  }, [theme]);

  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={theme === "light"}
      title={`Switch to ${nextTheme} theme`}
      onClick={() => setTheme(nextTheme)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 18h6m-5 3h4m-2-19a7 7 0 0 0-4 12.75c.6.43 1 1.07 1 1.75h6c0-.68.4-1.32 1-1.75A7 7 0 0 0 12 2Z" />
      </svg>
    </button>
  );
}
