// Same 4 themes the old project had (my-app/src/themes.js), carried over
// almost unchanged. The old color names (primary, secondary, "fifth",
// "eight"...) were kept so a side-by-side diff with the old file is easy —
// renaming them to something nicer is a good follow-up, not part of this
// move.
export const THEME_NAMES = ["light", "dark", "halloween", "summer"] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export type ThemeColors = {
  primary: string;
  secondary: string;
  tertiary: string;
  quartary: string;
  fifth: string;
  sixth: string;
  seventh: string;
  eight: string;
  ninth: string;
};

export const themes: Record<ThemeName, ThemeColors> = {
  light: {
    primary: "#AAD7D9",
    secondary: "#1F1F1F",
    tertiary: "#FBF9F1",
    quartary: "#92C7CF",
    fifth: "#E5E1DA",
    sixth: "#ffffff",
    seventh: "#FBF9F1",
    eight: "#E5E1DA",
    ninth: "#303030",
  },
  dark: {
    primary: "#377D81",
    secondary: "#FBF9F1",
    tertiary: "#303030",
    quartary: "#377D81",
    fifth: "#181818",
    sixth: "#303030",
    seventh: "#FBF9F1",
    eight: "#E5E1DA",
    ninth: "#303030",
  },
  // "halloween" and "summer" are the old project's stand-ins for extra
  // sensory-friendly palettes — lower-contrast, no stark black/white. Real
  // ADHD/sensory-sensitive themes are follow-up work (see comment.txt); for
  // now we keep the two examples that already existed.
  halloween: {
    primary: "#E7BCDE",
    secondary: "#BB9CC0",
    tertiary: "#67729D",
    quartary: "#FED9ED",
    fifth: "#E5E1DA",
    sixth: "#303030",
    seventh: "#FBF9F1",
    eight: "#E5E1DA",
    ninth: "#303030",
  },
  summer: {
    primary: "#E76161",
    secondary: "#B04759",
    tertiary: "#F99B7D",
    quartary: "#8BACAA",
    fifth: "#E5E1DA",
    sixth: "#303030",
    seventh: "#FBF9F1",
    eight: "#B04759",
    ninth: "#303030",
  },
};

export const MIN_FONT_SIZE = 12;
export const MAX_FONT_SIZE = 24;
