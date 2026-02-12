import { FileText, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "../shared/Logo";

interface PopupHeaderProps {
  onOpenTemplates?: () => void;
  onOpenSettings?: () => void;
}

export function PopupHeader({ onOpenTemplates, onOpenSettings }: PopupHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b px-4 py-3">
      <div className="flex items-center gap-2.5">
        <Logo size="sm" />
        <div>
          <h1 className="text-sm leading-tight font-bold">CurlyPrompt</h1>
          <span className="text-primary text-[10px] font-medium tracking-wider uppercase">
            Extension v2.4.0
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon-sm" onClick={onOpenTemplates}>
          <FileText className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onOpenSettings}>
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
