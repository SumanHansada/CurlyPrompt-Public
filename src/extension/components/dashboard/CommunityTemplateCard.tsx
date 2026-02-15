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
}

export function CommunityTemplateCard({
  template,
  onAddToLibrary,
  onShare,
}: CommunityTemplateCardProps) {
  const { t } = useTranslation();
  const initials = template.authorHandle.replace("@", "").slice(0, 2).toUpperCase();

  const formattedUpvotes =
    template.upvotes >= 1000
      ? `${(template.upvotes / 1000).toFixed(1)}k`
      : String(template.upvotes);

  return (
    <Card className="group focus-within:ring-ring relative flex flex-col overflow-hidden transition-shadow focus-within:ring-2 focus-within:outline-none focus-within:ring-inset hover:shadow-md">
      <CardContent className="flex flex-1 flex-col p-4">
        {/* Header: author + share */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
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
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={() => onShare?.(template)}
            aria-label="Share"
          >
            <Share2 className="h-3 w-3" />
          </Button>
        </div>

        {/* Preview with variable highlights */}
        <div
          className="bg-muted/50 text-muted-foreground [&_.text-primary]:text-primary mb-3 line-clamp-4 flex-1 rounded-md p-2.5 font-mono text-xs leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: highlightVariables(template.template),
          }}
        />

        {/* Upvotes + Tags */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ThumbsUp className="text-muted-foreground h-3.5 w-3.5" />
            <span className="text-muted-foreground text-xs">{formattedUpvotes}</span>
          </div>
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
        </div>

        {/* Add to Library */}
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full gap-2"
          onClick={() => onAddToLibrary?.(template)}
        >
          <Plus className="h-3.5 w-3.5" />
          {t("dashboard.marketplaceAddToLibrary")}
        </Button>
      </CardContent>
    </Card>
  );
}
