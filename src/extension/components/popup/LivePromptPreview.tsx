import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";

interface LivePromptPreviewProps {
  prompt: string;
  className?: string;
}

export function LivePromptPreview({ prompt, className }: LivePromptPreviewProps) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <div className={cn("flex min-h-0 flex-col border-t px-4", className)}>
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="hover:bg-muted/50 focus-visible:ring-ring flex w-full shrink-0 cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
      >
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
          <span className="inline-block h-2 w-2 rounded-full bg-yellow-500" />
          <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
        </div>
        <span className="text-xs font-semibold tracking-wider uppercase">
          {t("popup.livePrompt")}
        </span>
        <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-500">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {t("popup.synced")}
        </span>
        {collapsed ? (
          <ChevronDown className="text-muted-foreground h-3.5 w-3.5" />
        ) : (
          <ChevronUp className="text-muted-foreground h-3.5 w-3.5" />
        )}
      </button>
      {!collapsed && (
        <div className="flex min-h-0 flex-1 flex-col pb-3">
          <div className="scrollbar-theme bg-card min-h-0 flex-1 overflow-y-auto rounded-lg border p-3">
            <pre className="text-foreground/90 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              {prompt || t("popup.promptPlaceholder")}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
