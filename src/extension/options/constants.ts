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
  DOCS: "docs",
} as const;

/** Dashboard section ids for library/collections/docs (used in routing and sidebar). */
export const SECTION = {
  ALL: "all",
  MARKETPLACE: PATH.MARKETPLACE,
  FAVORITES: PATH.FAVORITES,
  RECENT: PATH.RECENT,
  DOCS: PATH.DOCS,
} as const;

/** Prefix for collection ids (e.g. col-professional). */
export const COLLECTION_ID_PREFIX = "col-" as const;

/** Marketplace sort modes. */
export const MARKETPLACE_SORT = {
  TRENDING: "trending",
  MOST_UPVOTED: "mostUpvoted",
  RECENT: "recent",
} as const;

export type MarketplaceSort = (typeof MARKETPLACE_SORT)[keyof typeof MARKETPLACE_SORT];

/** Hash URLs for dashboard sidebar items. */
export const DASHBOARD_HASH = {
  ALL: "#/",
  MARKETPLACE: "#/marketplace",
  FAVORITES: "#/favorites",
  RECENT: "#/recent",
  DOCS: "#/docs",
  collection: (id: string) => `#/collection/${encodeURIComponent(id)}`,
  tag: (slug: string) => `#/tag/${encodeURIComponent(slug)}`,
} as const;

export { LIBRARY_VIEW, type LibraryView } from "@/lib/constants";
