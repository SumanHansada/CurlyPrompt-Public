import React from "react";
import { useTranslation } from "react-i18next";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseVariables } from "@/lib/templateParser";
import { MOCK_COMMUNITY_TEMPLATES } from "@/lib/mockCommunityTemplates";
import type { CommunityTemplate, Template, VariableConfig } from "@/lib/types";
import { CommunityTemplateCard } from "./CommunityTemplateCard";

const SORT_TRENDING = "trending";
const SORT_MOST_UPVOTED = "mostUpvoted";
const SORT_RECENT = "recent";

type SortMode = typeof SORT_TRENDING | typeof SORT_MOST_UPVOTED | typeof SORT_RECENT;

function sortTemplates(templates: CommunityTemplate[], sort: SortMode): CommunityTemplate[] {
  const copy = [...templates];
  if (sort === SORT_MOST_UPVOTED) {
    return copy.sort((a, b) => b.upvotes - a.upvotes);
  }
  if (sort === SORT_RECENT) {
    return copy.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }
  return copy.sort((a, b) => b.upvotes - a.upvotes);
}

function keyToLabel(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function communityToTemplate(ct: CommunityTemplate): Template {
  const now = new Date().toISOString();
  const keys = parseVariables(ct.template);
  const variables: VariableConfig[] = keys.map((key) => ({
    key,
    label: keyToLabel(key),
    type: "text" as const,
    required: false,
  }));
  return {
    id: crypto.randomUUID(),
    source: "local",
    name: ct.name,
    template: ct.template,
    tags: ct.tags,
    variables,
    isFavorite: false,
    createdAt: now,
    updatedAt: now,
  };
}

interface MarketplaceViewProps {
  searchQuery: string;
  onAddToLibrary: (template: Template) => void;
}

export function MarketplaceView({ searchQuery, onAddToLibrary }: MarketplaceViewProps) {
  const { t } = useTranslation();
  const [sortMode, setSortMode] = React.useState<SortMode>(SORT_TRENDING);

  const filtered = React.useMemo(() => {
    let list = MOCK_COMMUNITY_TEMPLATES;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (ct) =>
          ct.name.toLowerCase().includes(q) ||
          ct.template.toLowerCase().includes(q) ||
          ct.tags.some((tag) => tag.toLowerCase().includes(q)) ||
          ct.authorHandle.toLowerCase().includes(q),
      );
    }
    return sortTemplates(list, sortMode);
  }, [searchQuery, sortMode]);

  const handleAddToLibrary = React.useCallback(
    (ct: CommunityTemplate) => {
      onAddToLibrary(communityToTemplate(ct));
    },
    [onAddToLibrary],
  );

  const sortButtons: { value: SortMode; labelKey: string }[] = [
    { value: SORT_TRENDING, labelKey: "dashboard.marketplaceTrending" },
    { value: SORT_MOST_UPVOTED, labelKey: "dashboard.marketplaceMostUpvoted" },
    { value: SORT_RECENT, labelKey: "dashboard.marketplaceRecent" },
  ];

  return (
    <div className="relative">
      {/* Coming Soon overlay */}
      <div
        className="bg-background/25 absolute inset-0 z-10 flex items-center justify-center rounded-xl backdrop-blur-xs"
        aria-hidden="true"
      >
        <span className="text-foreground/90 text-3xl font-bold tracking-wide">
          {t("dashboard.marketplaceComingSoon")}
        </span>
      </div>

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("dashboard.marketplaceTitle")}</h1>
          <p className="text-muted-foreground mt-1 text-sm">{t("dashboard.marketplaceDesc")}</p>
        </div>
        <div className="bg-muted/50 flex gap-1 rounded-md p-1">
          {sortButtons.map(({ value, labelKey }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSortMode(value)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                sortMode === value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((ct) => (
          <CommunityTemplateCard key={ct.id} template={ct} onAddToLibrary={handleAddToLibrary} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-muted-foreground py-12 text-center text-sm">
          {t("popup.noTemplatesFound")}
        </p>
      )}

      {/* Join the Community */}
      <div className="bg-card mt-8 flex items-center gap-4 rounded-xl p-5 shadow-sm">
        <div className="bg-primary/15 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
          <Users className="text-primary h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t("dashboard.marketplaceJoinTitle")}</p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {t("dashboard.marketplaceJoinDesc")}
          </p>
        </div>
        <button
          type="button"
          className="text-primary hover:text-primary/80 shrink-0 cursor-pointer text-sm font-medium transition-colors"
        >
          {t("dashboard.marketplaceLearnMore")}
        </button>
      </div>
    </div>
  );
}
