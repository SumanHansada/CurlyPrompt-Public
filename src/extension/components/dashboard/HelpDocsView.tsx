import React from "react";
import { useTranslation } from "react-i18next";
import { ExternalLink, Library } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HelpDocsView() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-8">
      <div className="flex items-center gap-3">
        <div className="bg-primary/10 text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-lg">
          <Library className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("dashboard.helpDocs")}</h1>
          <p className="text-muted-foreground text-sm">{t("dashboard.helpDocsPageDescription")}</p>
        </div>
      </div>

      <div className="bg-card border-input rounded-lg border p-6">
        <h2 className="text-muted-foreground mb-2 text-sm font-medium tracking-wider uppercase">
          {t("dashboard.viewDocs")}
        </h2>
        <p className="text-muted-foreground mb-4 text-sm">
          {t("dashboard.proTipDescBefore")}{" "}
          <code className="bg-muted rounded px-1">{"{{variable}}"}</code>{" "}
          {t("dashboard.proTipDescAfter")}
        </p>
        <Button variant="outline" size="sm" asChild>
          <a
            href="https://github.com/curlyprompt/curlyprompt#readme"
            target="_blank"
            rel="noopener noreferrer"
            className="gap-2"
          >
            {t("dashboard.learnMore")}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Button>
      </div>
    </div>
  );
}
