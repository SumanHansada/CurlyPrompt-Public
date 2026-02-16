import React from "react";
import { useTranslation } from "react-i18next";
import { Eye, GripHorizontal, GripVertical, Layers, Copy, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EDITOR_LAYOUT } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { MultiPromptResult } from "@/lib/promptGenerator";
import type { EditorLayout } from "@/lib/settings";

interface EditorPreviewProps {
  prompt: string;
  multiPrompts?: MultiPromptResult[];
  className?: string;
  /** Vertical = editor top / preview below (resize height). Horizontal = editor left / preview right (resize width). */
  editorLayout?: EditorLayout;
}

const MIN_HEIGHT = 60;
const MAX_HEIGHT = 500;
const DEFAULT_HEIGHT = 180;
const MIN_WIDTH = 280;
const MAX_WIDTH = 800;
const DEFAULT_WIDTH = 400;

export function EditorPreview({
  prompt,
  multiPrompts = [],
  className,
  editorLayout = EDITOR_LAYOUT.VERTICAL,
}: EditorPreviewProps) {
  const { t } = useTranslation();
  const [height, setHeight] = React.useState(DEFAULT_HEIGHT);
  const [width, setWidth] = React.useState(DEFAULT_WIDTH);
  const [showMulti, setShowMulti] = React.useState(false);
  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null);
  const isDragging = React.useRef(false);
  const startY = React.useRef(0);
  const startHeight = React.useRef(DEFAULT_HEIGHT);
  const startX = React.useRef(0);
  const startWidth = React.useRef(DEFAULT_WIDTH);

  const [is2xl, setIs2xl] = React.useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 96rem)").matches : false,
  );
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 96rem)");
    const handler = () => setIs2xl(mq.matches);
    mq.addEventListener("change", handler);
    setIs2xl(mq.matches);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const hasMultiOptions = multiPrompts.length > 0;
  const isVertical = editorLayout === EDITOR_LAYOUT.VERTICAL;
  const effectiveVertical = isVertical || (editorLayout === EDITOR_LAYOUT.HORIZONTAL && !is2xl);

  const handleVerticalResize = React.useCallback(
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

  const handleHorizontalResize = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      isDragging.current = true;
      startX.current = e.clientX;
      startWidth.current = width;

      const onMouseMove = (ev: MouseEvent) => {
        if (!isDragging.current) return;
        const delta = startX.current - ev.clientX;
        const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth.current + delta));
        setWidth(newWidth);
      };

      const onMouseUp = () => {
        isDragging.current = false;
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    },
    [width],
  );

  const handleCopyPrompt = React.useCallback(async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  }, []);

  return (
    <div
      className={cn(effectiveVertical ? "flex flex-col" : "flex flex-row", className)}
      style={!effectiveVertical ? { width } : undefined}
    >
      {/* Resize: vertical layout or horizontal below 2xl = height bar on top; horizontal at 2xl = width bar on left */}
      {effectiveVertical ? (
        <div
          className="hover:bg-muted/50 border-border flex cursor-row-resize items-center justify-center border-y py-1 transition-colors"
          onMouseDown={handleVerticalResize}
        >
          <GripHorizontal className="text-muted-foreground h-3 w-3" />
        </div>
      ) : (
        <div
          className="hover:bg-muted/50 border-border flex w-3 shrink-0 cursor-col-resize items-center justify-center border-r transition-colors"
          onMouseDown={handleHorizontalResize}
        >
          <GripVertical className="text-muted-foreground h-3 w-3" />
        </div>
      )}

      {/* Header + content wrapper */}
      <div className={cn("flex min-w-0 flex-1 flex-col", !effectiveVertical && "min-w-0")}>
        {/* Header */}
        <div className="flex h-12 shrink-0 items-center gap-2 px-4 py-2">
          <Eye className="text-primary h-3.5 w-3.5" />
          <span className="text-xs font-semibold tracking-wider uppercase">
            {t("editor.livePreview")}
          </span>
          {hasMultiOptions && (
            <Button
              variant={showMulti ? "default" : "outline"}
              size="sm"
              className="ml-auto h-6 gap-1.5 text-[10px]"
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
        <ScrollArea
          style={effectiveVertical ? { height } : undefined}
          className={!effectiveVertical ? "min-h-0 flex-1" : undefined}
        >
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
      </div>
    </div>
  );
}
