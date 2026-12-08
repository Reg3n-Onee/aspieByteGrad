"use client";

// Old project: theme + font size lived in React Context only (ThemeContext.js,
// FontSizeContext.js) — gone the moment you refreshed the page. Here the
// starting values come from the logged-in user's row in the database (read
// by a server component, passed in as props), so a refresh keeps your
// theme. Changing a setting still updates this context immediately (so the
// page re-colors right away) AND saves it to the server in the background.
import { createContext, useContext, useState, type ReactNode } from "react";
import { themes, type ThemeName } from "@/lib/themes";

type ThemeContextValue = {
  theme: ThemeName;
  fontSize: number;
  setTheme: (theme: ThemeName) => void;
  setFontSize: (size: number) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return value;
}

async function saveSettings(settings: { theme?: ThemeName; fontSize?: number }) {
  await fetch("/api/user/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
}

export default function ThemeProvider({
  initialTheme,
  initialFontSize,
  children,
}: {
  initialTheme: ThemeName;
  initialFontSize: number;
  children: ReactNode;
}) {
  const [theme, setThemeState] = useState(initialTheme);
  const [fontSize, setFontSizeState] = useState(initialFontSize);

  function setTheme(next: ThemeName) {
    setThemeState(next);
    void saveSettings({ theme: next });
  }

  function setFontSize(next: number) {
    setFontSizeState(next);
    void saveSettings({ fontSize: next });
  }

  const colors = themes[theme];

  return (
    <ThemeContext.Provider value={{ theme, fontSize, setTheme, setFontSize }}>
      <div
        style={{
          fontSize: `${fontSize}px`,
          // CSS variables so any element below can use var(--color-primary)
          // etc. without every component needing useTheme() itself.
          "--color-primary": colors.primary,
          "--color-secondary": colors.secondary,
          "--color-tertiary": colors.tertiary,
          "--color-quartary": colors.quartary,
          "--color-fifth": colors.fifth,
          "--color-sixth": colors.sixth,
          "--color-seventh": colors.seventh,
          "--color-eight": colors.eight,
          "--color-ninth": colors.ninth,
        } as React.CSSProperties}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
