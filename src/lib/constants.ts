/** Library view mode for template list. */
export const LIBRARY_VIEW = {
  GRID: "grid",
  LIST: "list",
} as const;

export type LibraryView = (typeof LIBRARY_VIEW)[keyof typeof LIBRARY_VIEW];
