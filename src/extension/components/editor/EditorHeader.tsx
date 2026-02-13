import React from "react";
import { ChevronRight, History, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { TemplateVersion } from "@/lib/types";

interface EditorHeaderProps {
  templateName: string;
  isNew: boolean;
  onCancel: () => void;
  onSave: () => void;
  versions?: TemplateVersion[];
  onRestoreVersion?: (version: TemplateVersion) => void;
}

export function EditorHeader({
  templateName,
  isNew,
  onCancel,
  onSave,
  versions = [],
  onRestoreVersion,
}: EditorHeaderProps) {
  const [historyOpen, setHistoryOpen] = React.useState(false);

  return (
    <header className="bg-background flex items-center justify-between border-b px-6 py-3">
      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={onCancel}
          className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        >
          Templates
        </button>
        <ChevronRight className="text-muted-foreground h-3.5 w-3.5" />
        <span className="text-primary font-medium">{isNew ? "New Template" : "Edit"}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold">{templateName || "Untitled Template"}</span>
      </div>
      <div className="flex items-center gap-2">
        {!isNew && versions.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setHistoryOpen(true)}
          >
            <History className="h-3.5 w-3.5" />
            History ({versions.length})
          </Button>
        )}
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={onSave} className="gap-2">
          <Save className="h-4 w-4" />
          Save Template
        </Button>
      </div>

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Version History</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-2 pr-3">
              {[...versions].reverse().map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    onRestoreVersion?.(v);
                    setHistoryOpen(false);
                  }}
                  className="hover:bg-muted w-full cursor-pointer rounded-lg border p-3 text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{v.name}</span>
                    <span className="text-muted-foreground text-xs">
                      {new Date(v.savedAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-1 line-clamp-2 font-mono text-xs">
                    {v.template.slice(0, 120)}
                    {v.template.length > 120 ? "..." : ""}
                  </p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </header>
  );
}
