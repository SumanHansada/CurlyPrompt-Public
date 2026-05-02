import { Star, Copy, Download, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { highlightVariables } from "@/lib/templateParser";
import { cn } from "@/lib/utils";
import type { TagRecord, Template } from "@/lib/types";

const TAG_VARIANT_MAP: Record<string, "coding" | "marketing" | "content" | "security" | "info"> = {
  coding: "coding",
  python: "coding",
  marketing: "marketing",
  copywriting: "marketing",
  content: "content",
  video: "content",
  blog: "content",
  security: "security",
};

interface TemplateCardProps {
  template: Template;
  globalTags?: TagRecord[];
  onEdit?: (id: string) => void;
  onCopy?: (id: string) => void;
  onDownload?: (id: string) => void;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, id: string) => void;
}

export function TemplateCard({
  template,
  globalTags = [],
  onEdit,
  onCopy,
  onDownload,
  onDelete,
  onToggleFavorite,
  draggable,
  onDragStart,
}: TemplateCardProps) {
  const tagNameById = new Map(globalTags.map((t) => [t.id, t.name]));
  const highlightedTemplate = highlightVariables(template.template);
  const resolvedTagNames = template.tagIds
    .map((id) => tagNameById.get(id))
    .filter((name): name is string => !!name);
  return (
    <Card
      className={cn(
        "group focus-within:ring-ring relative flex flex-col overflow-hidden transition-shadow focus-within:ring-2 focus-within:outline-none focus-within:ring-inset hover:shadow-md",
        draggable && "cursor-grab",
      )}
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, template.id)}
    >
      <CardContent className="flex flex-1 flex-col px-4 pt-3 pb-4">
        {/* Header */}
        <div className="mb-2 flex min-h-10 items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite?.(template.id)}
              className="shrink-0 cursor-pointer"
            >
              <Star
                className={cn(
                  "h-4 w-4 transition-colors",
                  template.isFavorite
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground hover:text-amber-400",
                )}
              />
            </button>
            <h3 className="min-w-0 truncate text-sm font-semibold" title={template.name}>
              {template.name}
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-6 w-6"
              onClick={() => onCopy?.(template.id)}
            >
              <Copy className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-6 w-6"
              onClick={() => onDownload?.(template.id)}
            >
              <Download className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-6 w-6"
              onClick={() => onEdit?.(template.id)}
            >
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive hover:text-destructive h-6 w-6"
              onClick={() => onDelete?.(template.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Preview with variable highlights */}
        <div
          className="bg-muted/50 text-muted-foreground [&_.text-primary]:text-primary mb-3 line-clamp-5 flex-1 rounded-md p-2.5 font-mono text-xs leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: highlightedTemplate,
          }}
        />

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {resolvedTagNames.map((tag) => (
            <Badge
              key={tag}
              variant={TAG_VARIANT_MAP[tag] ?? "info"}
              className="text-[10px] uppercase"
            >
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
