import React from "react";
import { useTranslation } from "react-i18next";
import { LayoutGrid, List, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { LIBRARY_VIEW, type LibraryView } from "@/lib/constants";
import { MARKETPLACE_SORT, type MarketplaceSort } from "@/extension/options/constants";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { parseVariables } from "@/lib/templateParser";
import { MOCK_COMMUNITY_TEMPLATES } from "@/lib/mockCommunityTemplates";
import type { CommunityTemplate, Template, VariableConfig } from "@/lib/types";
import { CommunityTemplateCard } from "./CommunityTemplateCard";

function sortTemplates(templates: CommunityTemplate[], sort: MarketplaceSort): CommunityTemplate[] {
  const copy = [...templates];
  if (sort === MARKETPLACE_SORT.MOST_UPVOTED) {
    return copy.sort((a, b) => b.upvotes - a.upvotes);
  }
  if (sort === MARKETPLACE_SORT.RECENT) {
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
  viewMode: LibraryView;
  onViewModeChange: (mode: LibraryView) => void;
}

export function MarketplaceView({
  searchQuery,
  onAddToLibrary,
  viewMode,
  onViewModeChange,
}: MarketplaceViewProps) {
  const { t } = useTranslation();
  const [sortMode, setSortMode] = React.useState<MarketplaceSort>(MARKETPLACE_SORT.TRENDING);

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

  const sortButtons: { value: MarketplaceSort; labelKey: string }[] = [
    { value: MARKETPLACE_SORT.TRENDING, labelKey: "dashboard.marketplaceTrending" },
    { value: MARKETPLACE_SORT.MOST_UPVOTED, labelKey: "dashboard.marketplaceMostUpvoted" },
    { value: MARKETPLACE_SORT.RECENT, labelKey: "dashboard.marketplaceRecent" },
  ];

  return (
    <div>
      {/* Header — structure matches TemplateGrid for consistent padding */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("dashboard.marketplaceTitle")}</h1>
          <p className="text-muted-foreground mt-1 text-sm">{t("dashboard.marketplaceDesc")}</p>
        </div>
        <div className="flex items-center gap-3">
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
          <ToggleGroup
            type="single"
            value={viewMode}
            onValueChange={(v) => {
              if (v === LIBRARY_VIEW.GRID || v === LIBRARY_VIEW.LIST) onViewModeChange(v);
            }}
            className="bg-muted/50"
          >
            <ToggleGroupItem value={LIBRARY_VIEW.GRID} size="sm">
              <LayoutGrid className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value={LIBRARY_VIEW.LIST} size="sm">
              <List className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {/* Grid / List */}
      <div className="relative">
        {viewMode === LIBRARY_VIEW.GRID ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((ct) => (
              <CommunityTemplateCard
                key={ct.id}
                template={ct}
                onAddToLibrary={handleAddToLibrary}
                variant="grid"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((ct) => (
              <CommunityTemplateCard
                key={ct.id}
                template={ct}
                onAddToLibrary={handleAddToLibrary}
                variant="list"
              />
            ))}
          </div>
        )}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center rounded-lg backdrop-blur-xs",
            "bg-background/50",
          )}
          aria-hidden
        >
          <span className="text-foreground text-xl font-semibold drop-shadow-sm">
            {t("dashboard.marketplaceComingSoon")}
          </span>
        </div>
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
