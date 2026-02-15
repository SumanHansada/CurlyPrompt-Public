import { useTranslation } from "react-i18next";
import { Share2, ThumbsUp, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CommunityTemplate } from "@/lib/types";

const TAG_VARIANT_MAP: Record<string, "coding" | "marketing" | "content" | "security" | "info"> = {
  DATABASE: "coding",
  SQL: "coding",
  MARKETING: "marketing",
  REACT: "coding",
  TESTING: "coding",
  API: "coding",
  DOCUMENTATION: "content",
  CAREER: "content",
  WRITING: "content",
  DEBUGGING: "coding",
  QA: "security",
};

function highlightVariables(text: string, maxLength = 160): string {
  const truncated = text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  return truncated.replace(/\{\{([^}]+)\}\}/g, '<span class="text-primary font-medium">$&</span>');
}

interface CommunityTemplateCardProps {
  template: CommunityTemplate;
  onAddToLibrary?: (template: CommunityTemplate) => void;
  onShare?: (template: CommunityTemplate) => void;
  variant?: "grid" | "list";
}

export function CommunityTemplateCard({
  template,
  onAddToLibrary,
  onShare,
  variant = "grid",
}: CommunityTemplateCardProps) {
  const { t } = useTranslation();
  const initials = template.authorHandle.replace("@", "").slice(0, 2).toUpperCase();

  const formattedUpvotes =
    template.upvotes >= 1000
      ? `${(template.upvotes / 1000).toFixed(1)}k`
      : String(template.upvotes);

  return (
    <Card className="group focus-within:ring-ring relative flex flex-col overflow-hidden transition-shadow focus-within:ring-2 focus-within:outline-none focus-within:ring-inset hover:shadow-md">
      <CardContent
        className={
          variant === "list"
            ? "flex flex-1 flex-row items-center gap-4 px-4 pt-3 pb-4"
            : "flex flex-1 flex-col px-4 pt-3 pb-4"
        }
      >
        {variant === "list" ? (
          <>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex min-h-8 items-center justify-between gap-2">
                <h3 className="min-w-0 flex-1 truncate text-sm font-semibold" title={template.name}>
                  {template.name}
                </h3>
                <div className="flex shrink-0 items-center gap-2">
                  <div
                    className="bg-muted flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
                    aria-hidden
                  >
                    {initials}
                  </div>
                  <span className="text-muted-foreground text-xs">
                    {t("dashboard.marketplaceBy")} {template.authorHandle}
                  </span>
                </div>
              </div>
              <div
                className="bg-muted/50 text-muted-foreground [&_.text-primary]:text-primary line-clamp-2 flex-1 rounded-md p-2 font-mono text-xs leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: highlightVariables(template.template),
                }}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {template.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant={TAG_VARIANT_MAP[tag] ?? "info"}
                      className="text-[10px] uppercase"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <ThumbsUp className="text-muted-foreground h-3.5 w-3.5" />
                  <span className="text-muted-foreground text-xs">{formattedUpvotes}</span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => onAddToLibrary?.(template)}
              >
                <Plus className="h-3.5 w-3.5" />
                {t("dashboard.marketplaceAddToLibrary")}
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="h-9 w-9 shrink-0"
                onClick={() => onShare?.(template)}
                aria-label="Share"
              >
                <Share2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Header: template heading (left) | author + avatar (right) */}
            <div className="mb-2 flex min-h-10 items-center justify-between gap-2">
              <h3 className="min-w-0 flex-1 truncate text-sm font-semibold" title={template.name}>
                {template.name}
              </h3>
              <div className="flex shrink-0 items-center gap-1.5">
                <div
                  className="bg-muted flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                  aria-hidden
                >
                  {initials}
                </div>
                <span className="text-muted-foreground truncate text-xs">
                  {t("dashboard.marketplaceBy")} {template.authorHandle}
                </span>
              </div>
            </div>

            {/* Preview with variable highlights */}
            <div
              className="bg-muted/50 text-muted-foreground [&_.text-primary]:text-primary mb-3 line-clamp-4 min-h-[5rem] flex-1 rounded-md p-2.5 font-mono text-xs leading-relaxed"
              dangerouslySetInnerHTML={{
                __html: highlightVariables(template.template),
              }}
            />

            {/* Tags (left) | Likes (right) */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {template.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant={TAG_VARIANT_MAP[tag] ?? "info"}
                    className="text-[10px] uppercase"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <ThumbsUp className="text-muted-foreground h-3.5 w-3.5" />
                <span className="text-muted-foreground text-xs">{formattedUpvotes}</span>
              </div>
            </div>

            {/* Add to Library + Share */}
            <div className="mt-2 flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-2"
                onClick={() => onAddToLibrary?.(template)}
              >
                <Plus className="h-3.5 w-3.5" />
                {t("dashboard.marketplaceAddToLibrary")}
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="h-9 w-9 shrink-0"
                onClick={() => onShare?.(template)}
                aria-label="Share"
              >
                <Share2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
