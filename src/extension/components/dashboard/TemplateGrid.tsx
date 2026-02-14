import { useTranslation } from "react-i18next";
import { Plus, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LIBRARY_VIEW, type LibraryView } from "@/lib/constants";
import type { Template } from "@/lib/types";
import { TemplateCard } from "./TemplateCard";

interface TemplateGridProps {
  templates: Template[];
  viewMode: LibraryView;
  onViewModeChange: (mode: LibraryView) => void;
  onEdit?: (id: string) => void;
  onCopy?: (id: string) => void;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onCreateNew?: () => void;
  onDragStart?: (e: React.DragEvent, id: string) => void;
}

export function TemplateGrid({
  templates,
  viewMode,
  onViewModeChange,
  onEdit,
  onCopy,
  onDelete,
  onToggleFavorite,
  onCreateNew,
  onDragStart,
}: TemplateGridProps) {
  const { t } = useTranslation();

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("dashboard.templateLibrary")}</h1>
          <p className="text-muted-foreground mt-1 text-sm">{t("dashboard.templateLibraryDesc")}</p>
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

      {/* Grid */}
      {viewMode === LIBRARY_VIEW.GRID ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              onEdit={onEdit}
              onCopy={onCopy}
              onDelete={onDelete}
              onToggleFavorite={onToggleFavorite}
              draggable
              onDragStart={onDragStart}
            />
          ))}
          {/* Create New Card */}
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
        </div>
      ) : (
        <div className="space-y-2">
          {templates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              onEdit={onEdit}
              onCopy={onCopy}
              onDelete={onDelete}
              onToggleFavorite={onToggleFavorite}
              draggable
              onDragStart={onDragStart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
