export type View = "dashboard" | "editor" | "settings";

export const VIEW = {
  DASHBOARD: "dashboard" as const,
  EDITOR: "editor" as const,
  SETTINGS: "settings" as const,
} satisfies Record<string, View>;

export const HASH = {
  DASHBOARD: "#/",
  SETTINGS: "#/settings",
  EDIT: "#/edit",
} as const;

export const PATH = {
  SETTINGS: "settings",
  EDIT: "edit",
} as const;

export { LIBRARY_VIEW, type LibraryView } from "@/lib/constants";
