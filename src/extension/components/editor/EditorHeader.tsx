import React from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight, History, LayoutPanelLeft, PanelBottom, Save } from "lucide-react";
import { MOD_KEY_LABEL } from "@/lib/platform";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/extension/components/shared/ThemeToggle";
import { EDITOR_LAYOUT } from "@/lib/constants";
import type { TemplateVersion } from "@/lib/types";
import type { EditorLayout } from "@/lib/settings";

interface EditorHeaderProps {
  templateName: string;
  isNew: boolean;
  onCancel: () => void;
  onSave: () => void;
  /** Disable save button (e.g. validation warnings present). */
  saveDisabled?: boolean;
  versions?: TemplateVersion[];
  onRestoreVersion?: (version: TemplateVersion) => void;
  /** Current editor layout; when set, show layout toggle. */
  editorLayout?: EditorLayout;
  /** Called when user toggles layout; persists via parent. */
  onEditorLayoutChange?: (layout: EditorLayout) => void;
}

export function EditorHeader({
  templateName,
  isNew,
  onCancel,
  onSave,
  saveDisabled = false,
  versions = [],
  onRestoreVersion,
  editorLayout = EDITOR_LAYOUT.VERTICAL,
  onEditorLayoutChange,
}: EditorHeaderProps) {
  const { t } = useTranslation();
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const nextLayout: EditorLayout =
    editorLayout === EDITOR_LAYOUT.VERTICAL ? EDITOR_LAYOUT.HORIZONTAL : EDITOR_LAYOUT.VERTICAL;

  return (
    <header className="bg-background flex items-center justify-between border-b px-6 py-3">
      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={onCancel}
          className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        >
          {t("editor.templates")}
        </button>
        <ChevronRight className="text-muted-foreground h-3.5 w-3.5" />
        <span className="text-primary font-medium">
          {isNew ? t("editor.newTemplate") : t("editor.edit")}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold">
          {templateName || t("editor.untitledTemplate")}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {onEditorLayoutChange && (
          <Button
            variant="ghost"
            size="icon"
            className="hidden 2xl:inline-flex"
            onClick={() => onEditorLayoutChange(nextLayout)}
            aria-label={t("editor.layoutToggle")}
            title={
              editorLayout === EDITOR_LAYOUT.VERTICAL
                ? t("editor.layoutHorizontal")
                : t("editor.layoutVertical")
            }
          >
            {editorLayout === EDITOR_LAYOUT.VERTICAL ? (
              <PanelBottom className="h-4 w-4" />
            ) : (
              <LayoutPanelLeft className="h-4 w-4" />
            )}
          </Button>
        )}
        <ThemeToggle />
        {!isNew && versions.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setHistoryOpen(true)}
          >
            <History className="h-4 w-4" />
            {t("editor.history", { count: versions.length })}
          </Button>
        )}
        <Button variant="ghost" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button
          onClick={onSave}
          disabled={saveDisabled}
          className="gap-2"
          title={saveDisabled ? t("editor.saveDisabledWarnings") : undefined}
        >
          <Save className="h-4 w-4" />
          {t("editor.saveTemplate")}
          <kbd className="bg-primary-foreground/20 ml-1 rounded px-1.5 py-0.5 text-[10px] font-medium">
            {MOD_KEY_LABEL} S
          </kbd>
        </Button>
      </div>

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("editor.versionHistory")}</DialogTitle>
            <DialogDescription className="sr-only">
              {t("editor.versionHistoryDescription")}
            </DialogDescription>
          </DialogHeader>
          <div className="relative">
            <ScrollArea className="max-h-[320px]">
              <div className="pr-3">
                {[...versions].reverse().map((v, index) => (
                  <div key={v.id} className="relative flex gap-3 pb-4 last:pb-0">
                    {/* Timeline line (connects to next item) */}
                    {index < versions.length - 1 && (
                      <div
                        className="bg-border absolute top-5 bottom-0 left-[5px] w-px"
                        aria-hidden
                      />
                    )}
                    {/* Timeline dot */}
                    <div
                      className="bg-primary ring-background relative z-10 mt-1.5 h-3 w-3 shrink-0 rounded-full ring-2"
                      aria-hidden
                    />
                    {/* Card */}
                    <button
                      type="button"
                      onClick={() => {
                        onRestoreVersion?.(v);
                        setHistoryOpen(false);
                      }}
                      className="hover:bg-muted border-input flex flex-1 cursor-pointer flex-col rounded-lg border p-3 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{v.name}</span>
                        <span className="text-muted-foreground shrink-0 text-xs">
                          {new Date(v.savedAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1 line-clamp-2 font-mono text-xs">
                        {v.template.slice(0, 120)}
                        {v.template.length > 120 ? "..." : ""}
                      </p>
                    </button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
