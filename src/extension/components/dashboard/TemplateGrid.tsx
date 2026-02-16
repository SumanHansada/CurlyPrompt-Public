import { useTranslation } from "react-i18next";
import { Plus, LayoutGrid, List, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LIBRARY_VIEW, type LibraryView } from "@/lib/constants";
import { SECTION } from "@/extension/options/constants";
import type { TagRecord, Template } from "@/lib/types";
import { TemplateCard } from "./TemplateCard";

interface TemplateGridProps {
  templates: Template[];
  viewMode: LibraryView;
  onViewModeChange: (mode: LibraryView) => void;
  activeSection?: string;
  onEdit?: (id: string) => void;
  onCopy?: (id: string) => void;
  onDownload?: (id: string) => void;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onCreateNew?: () => void;
  onDragStart?: (e: React.DragEvent, id: string) => void;
  globalTags?: TagRecord[];
}

export function TemplateGrid({
  templates,
  viewMode,
  onViewModeChange,
  activeSection = SECTION.ALL,
  onEdit,
  onCopy,
  onDownload,
  onDelete,
  onToggleFavorite,
  onCreateNew,
  onDragStart,
  globalTags = [],
}: TemplateGridProps) {
  const { t } = useTranslation();
  const isFavorites = activeSection === SECTION.FAVORITES;
  const isRecent = activeSection === SECTION.RECENT;
  const title = isFavorites
    ? t("dashboard.favorites")
    : isRecent
      ? t("dashboard.recent")
      : t("dashboard.templateLibrary");
  const description = isFavorites
    ? t("dashboard.favoritesDesc")
    : isRecent
      ? t("dashboard.recentDesc")
      : t("dashboard.templateLibraryDesc");

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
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

      {/* Favorites empty state */}
      {isFavorites && templates.length === 0 && (
        <a
          href="#/"
          className="bg-card hover:border-primary/50 text-muted-foreground hover:text-foreground flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-12 transition-colors"
        >
          <div className="bg-muted/50 flex h-16 w-16 items-center justify-center rounded-full">
            <Star className="text-muted-foreground h-8 w-8" />
          </div>
          <div className="text-center">
            <p className="font-medium">{t("dashboard.favoritesEmpty")}</p>
            <p className="text-muted-foreground mt-1 text-sm">
              {t("dashboard.favoritesEmptyDesc")}
            </p>
          </div>
          <span className="text-primary text-sm font-medium">{t("dashboard.allTemplates")}</span>
        </a>
      )}

      {/* Grid */}
      {!isFavorites || templates.length > 0 ? (
        viewMode === LIBRARY_VIEW.GRID ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {templates.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                globalTags={globalTags}
                onEdit={onEdit}
                onCopy={onCopy}
                onDownload={onDownload}
                onDelete={onDelete}
                onToggleFavorite={onToggleFavorite}
                draggable
                onDragStart={onDragStart}
              />
            ))}
            {/* Create New Card (only in All Templates / collections, not Favorites or Recent) */}
            {!isFavorites && !isRecent && (
              <Card
                role="button"
                tabIndex={0}
                className="hover:border-primary hover:bg-primary/5 focus-visible:ring-ring flex cursor-pointer items-center justify-center border-dashed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset"
                onClick={onCreateNew}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onCreateNew?.();
                  }
                }}
              >
                <CardContent className="text-muted-foreground flex flex-col items-center gap-2 p-8">
                  <Plus className="h-8 w-8" />
                  <span className="text-sm font-medium">{t("dashboard.createNew")}</span>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {templates.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                globalTags={globalTags}
                onEdit={onEdit}
                onCopy={onCopy}
                onDownload={onDownload}
                onDelete={onDelete}
                onToggleFavorite={onToggleFavorite}
                draggable
                onDragStart={onDragStart}
              />
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}
