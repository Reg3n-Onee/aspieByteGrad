"use client";

import { useTheme } from "@/components/ThemeProvider";
import { themes, THEME_NAMES, MIN_FONT_SIZE, MAX_FONT_SIZE } from "@/lib/themes";

// Replaces the old Settings.jsx "Appearance" tab. Clicking a theme swatch
// calls setTheme(), which updates the page immediately (via ThemeProvider's
// context) and saves the choice to the server in the background — the same
// pattern as the font size slider below it.
export default function ThemeSettings() {
  const { theme, fontSize, setTheme, setFontSize } = useTheme();

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-2xl font-medium">Set Your Theme</h1>
        <div className="mt-4 flex gap-4">
          {THEME_NAMES.map((name) => {
            const colors = themes[name];
            return (
              <label key={name} className="flex flex-col items-center gap-2">
                <div className="grid h-[80px] w-[80px] grid-cols-2 overflow-hidden rounded">
                  <div style={{ background: colors.primary }} />
                  <div style={{ background: colors.quartary }} />
                  <div style={{ background: colors.fifth }} />
                  <div style={{ background: colors.tertiary }} />
                </div>
                <input
                  type="radio"
                  name="theme"
                  value={name}
                  checked={theme === name}
                  onChange={() => setTheme(name)}
                />
                <span className="text-sm capitalize">{name}</span>
              </label>
            );
          })}
        </div>
      </section>

      <section>
        <h1 className="text-2xl font-medium">Text Size</h1>
        <div className="mt-4 flex items-center gap-4">
          <input
            type="range"
            min={MIN_FONT_SIZE}
            max={MAX_FONT_SIZE}
            value={fontSize}
            onChange={(event) => setFontSize(Number(event.target.value))}
          />
          <span style={{ fontSize: `${fontSize}px` }}>Aa</span>
          <span className="text-sm text-[#464646]">{fontSize}px</span>
        </div>
      </section>
    </div>
  );
}
