import { useTranslation } from "react-i18next";
import { CheckCircle2 } from "lucide-react";

interface AutoSaveIndicatorProps {
  lastSaved: Date | null;
}

export function AutoSaveIndicator({ lastSaved }: AutoSaveIndicatorProps) {
  const { t } = useTranslation();

  if (!lastSaved) return null;

  const diff = Date.now() - lastSaved.getTime();
  const minutes = Math.floor(diff / 60000);

  let timeAgo: string;
  if (minutes < 1) timeAgo = t("editor.justNow");
  else if (minutes === 1) timeAgo = t("editor.minuteAgo");
  else if (minutes < 60) timeAgo = t("editor.minutesAgo", { count: minutes });
  else {
    const hours = Math.floor(minutes / 60);
    if (hours === 1) timeAgo = t("editor.hourAgo");
    else timeAgo = t("editor.hoursAgo", { count: hours });
  }

  return (
    <div className="text-success flex items-center gap-1.5 text-xs">
      <CheckCircle2 className="h-3.5 w-3.5" />
      <span>{t("editor.autoSaved", { timeAgo })}</span>
    </div>
  );
}
