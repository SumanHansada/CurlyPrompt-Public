import { useTranslation } from "react-i18next";
import { Lightbulb } from "lucide-react";

export function ProTipBanner() {
  const { t } = useTranslation();

  return (
    <div className="bg-card flex min-h-16 items-center gap-4 rounded-xl p-5 shadow-sm">
      <div className="bg-primary/15 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        <Lightbulb className="text-primary h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{t("dashboard.proTipTitle")}</p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          {t("dashboard.proTipDescBefore")}{" "}
          <code className="bg-muted text-variable rounded px-1.5 py-0.5 font-mono">
            {"{{like_this}}"}
          </code>{" "}
          {t("dashboard.proTipDescAfter")}
        </p>
      </div>
      <button
        type="button"
        className="text-primary hover:text-primary/80 shrink-0 cursor-pointer text-sm font-medium transition-colors"
      >
        {t("dashboard.learnMore")}
      </button>
    </div>
  );
}
