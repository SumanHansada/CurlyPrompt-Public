/** Library view mode for template list. */
export const LIBRARY_VIEW = {
  GRID: "grid",
  LIST: "list",
} as const;

export type LibraryView = (typeof LIBRARY_VIEW)[keyof typeof LIBRARY_VIEW];

/** Editor layout: vertical (editor top, preview below) or horizontal (editor left, preview right). */
export const EDITOR_LAYOUT = {
  VERTICAL: "vertical",
  HORIZONTAL: "horizontal",
} as const;

export type EditorLayout = (typeof EDITOR_LAYOUT)[keyof typeof EDITOR_LAYOUT];

/** UI theme for theme-provider and settings. */
export const THEME = {
  DARK: "dark",
  LIGHT: "light",
  SYSTEM: "system",
} as const;

export type Theme = (typeof THEME)[keyof typeof THEME];
