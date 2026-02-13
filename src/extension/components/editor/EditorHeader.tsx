import { ChevronRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EditorHeaderProps {
  templateName: string;
  isNew: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export function EditorHeader({ templateName, isNew, onCancel, onSave }: EditorHeaderProps) {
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
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={onSave} className="gap-2">
          <Save className="h-4 w-4" />
          Save Template
        </Button>
      </div>
    </header>
  );
}
