import React from "react";
import { useTranslation } from "react-i18next";
import { Eye, ChevronDown, ChevronUp, GripHorizontal, Layers, Copy, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MultiPromptResult } from "@/lib/promptGenerator";

interface EditorPreviewProps {
  prompt: string;
  multiPrompts?: MultiPromptResult[];
  className?: string;
}

const MIN_HEIGHT = 60;
const MAX_HEIGHT = 500;
const DEFAULT_HEIGHT = 180;

export function EditorPreview({ prompt, multiPrompts = [], className }: EditorPreviewProps) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = React.useState(false);
  const [height, setHeight] = React.useState(DEFAULT_HEIGHT);
  const [showMulti, setShowMulti] = React.useState(false);
  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null);
  const isDragging = React.useRef(false);
  const startY = React.useRef(0);
  const startHeight = React.useRef(DEFAULT_HEIGHT);

  const hasMultiOptions = multiPrompts.length > 0;

  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      isDragging.current = true;
      startY.current = e.clientY;
      startHeight.current = height;

      const onMouseMove = (ev: MouseEvent) => {
        if (!isDragging.current) return;
        const delta = startY.current - ev.clientY;
        const newHeight = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, startHeight.current + delta));
        setHeight(newHeight);
      };

      const onMouseUp = () => {
        isDragging.current = false;
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    },
    [height],
  );

  const handleCopyPrompt = React.useCallback(async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  }, []);

  return (
    <div className={cn("flex flex-col border-t", className)}>
      {/* Resize handle */}
      {!collapsed && (
        <div
          className="hover:bg-muted/50 flex cursor-row-resize items-center justify-center py-1 transition-colors"
          onMouseDown={handleMouseDown}
        >
          <GripHorizontal className="text-muted-foreground h-3 w-3" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="hover:bg-muted/50 -mx-1 flex flex-1 cursor-pointer items-center gap-2 rounded-md px-1 text-left transition-colors"
        >
          <Eye className="text-primary h-3.5 w-3.5" />
          <span className="text-xs font-semibold tracking-wider uppercase">
            {t("editor.livePreview")}
          </span>
          {collapsed ? (
            <ChevronDown className="text-muted-foreground ml-auto h-3.5 w-3.5" />
          ) : (
            <ChevronUp className="text-muted-foreground ml-auto h-3.5 w-3.5" />
          )}
        </button>
        {!collapsed && hasMultiOptions && (
          <Button
            variant={showMulti ? "default" : "outline"}
            size="sm"
            className="h-6 gap-1.5 text-[10px]"
            onClick={() => setShowMulti(!showMulti)}
          >
            <Layers className="h-3 w-3" />
            {showMulti
              ? t("editor.single")
              : t("editor.allVariants", { count: multiPrompts.length })}
          </Button>
        )}
      </div>

      {/* Content */}
      {!collapsed && (
        <ScrollArea style={{ height }}>
          <div className="border-t px-4 py-3 pb-6">
            {showMulti && hasMultiOptions ? (
              <div className="space-y-3">
                {multiPrompts.map((mp, idx) => (
                  <div
                    key={`${mp.variableKey}-${mp.optionValue}`}
                    className="bg-muted/20 rounded-lg border p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <Badge variant="info" className="text-[10px]">
                        {mp.label}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-5 w-5"
                        onClick={() => handleCopyPrompt(mp.prompt, idx)}
                      >
                        {copiedIdx === idx ? (
                          <Check className="h-3 w-3 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap italic">
                      {mp.prompt}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-primary/50 bg-muted/30 rounded-lg border-l-2 p-3">
                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap italic">
                  {prompt || t("editor.previewPlaceholder")}
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
