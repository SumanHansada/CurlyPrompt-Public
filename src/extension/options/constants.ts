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
  MARKETPLACE: "marketplace",
  FAVORITES: "favorites",
  RECENT: "recent",
  COLLECTION: "collection",
  TAG: "tag",
} as const;

/** Hash URLs for dashboard sidebar items. */
export const DASHBOARD_HASH = {
  ALL: "#/",
  MARKETPLACE: "#/marketplace",
  FAVORITES: "#/favorites",
  RECENT: "#/recent",
  collection: (id: string) => `#/collection/${encodeURIComponent(id)}`,
  tag: (slug: string) => `#/tag/${encodeURIComponent(slug)}`,
} as const;

export { LIBRARY_VIEW, type LibraryView } from "@/lib/constants";
