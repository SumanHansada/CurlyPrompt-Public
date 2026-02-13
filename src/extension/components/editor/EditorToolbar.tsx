import { useTranslation } from "react-i18next";
import { Bold, Italic, List, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface EditorToolbarProps {
  onInsertVariable?: () => void;
  wordCount: number;
  charCount: number;
}

export function EditorToolbar({ onInsertVariable, wordCount, charCount }: EditorToolbarProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-1 border-b px-4 py-2">
      <Button variant="ghost" size="icon-sm" className="h-7 w-7">
        <Bold className="h-3.5 w-3.5" />
      </Button>
      <Button variant="ghost" size="icon-sm" className="h-7 w-7">
        <Italic className="h-3.5 w-3.5" />
      </Button>
      <Button variant="ghost" size="icon-sm" className="h-7 w-7">
        <List className="h-3.5 w-3.5" />
      </Button>

      <Separator orientation="vertical" className="mx-1 h-5" />

      <Button
        variant="ghost"
        size="sm"
        className="text-primary hover:text-primary gap-1.5"
        onClick={onInsertVariable}
      >
        <PlusCircle className="h-3.5 w-3.5" />
        <span className="text-xs font-medium">{t("editor.insertVariable")}</span>
      </Button>

      <div className="text-muted-foreground ml-auto text-[11px]">
        <span className="font-mono">{t("editor.words", { count: wordCount })}</span>
        <span className="mx-2">|</span>
        <span className="font-mono">{t("editor.characters", { count: charCount })}</span>
      </div>
    </div>
  );
}
