import { useTranslation } from "react-i18next";
import { CircleHelp, FileText, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "../shared/Logo";
import { ThemeToggle } from "../shared/ThemeToggle";
import { getExtensionVersion } from "@/extension/version";

interface PopupHeaderProps {
  onOpenTemplates?: () => void;
  onOpenSettings?: () => void;
  onOpenTour?: () => void;
}

export function PopupHeader({ onOpenTemplates, onOpenSettings, onOpenTour }: PopupHeaderProps) {
  const { t } = useTranslation();

  return (
    <header className="bg-background sticky top-0 z-10 flex h-12 shrink-0 items-center justify-between border-b px-4 py-3">
      <div className="flex items-center gap-2.5">
        <Logo size="md" />
        <div>
          <h1 className="text-sm leading-tight font-bold">{t("common.appName")}</h1>
          <span className="text-primary text-[10px] font-medium tracking-wider uppercase">
            {t("popup.version", { version: getExtensionVersion() })}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <ThemeToggle size="sm" />
        <Button variant="ghost" size="icon-sm" onClick={onOpenTour} title={t("popup.takeTour")}>
          <CircleHelp className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onOpenTemplates} data-tour="open-dashboard">
          <FileText className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onOpenSettings}>
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
