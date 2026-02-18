import React from "react";
import { useTranslation } from "react-i18next";
import { CirclePlus, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "./SearchBar";
import { ThemeToggle } from "../shared/ThemeToggle";
import { MOD_KEY_LABEL } from "@/lib/platform";

interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreateNew: () => void;
  onExport?: () => void;
  onImport?: (file: File) => void;
  /** When true, shows marketplace-specific header (Publish Template, community search). */
  isMarketplace?: boolean;
  onPublishTemplate?: () => void;
  /** Override search placeholder for marketplace. */
  searchPlaceholderKey?: string;
}

export function DashboardHeader({
  searchQuery,
  onSearchChange,
  onCreateNew,
  onExport,
  onImport,
  isMarketplace = false,
  onPublishTemplate,
  searchPlaceholderKey,
}: DashboardHeaderProps) {
  const { t } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && onImport) {
        onImport(file);
        e.target.value = "";
      }
    },
    [onImport],
  );

  return (
    <header
      className="bg-background flex h-16 shrink-0 items-center gap-4 border-b px-6"
      data-tour="dashboard-header"
    >
      <SearchBar
        value={searchQuery}
        onChange={onSearchChange}
        className="max-w-md flex-1"
        placeholder={searchPlaceholderKey ? t(searchPlaceholderKey) : undefined}
      />
      <div className="ml-auto flex items-center gap-2">
        {isMarketplace ? (
          <>
            <ThemeToggle />
            <Button disabled onClick={onPublishTemplate ?? onCreateNew} className="gap-2">
              <Upload className="h-4 w-4" />
              {t("dashboard.marketplacePublish")}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              title={t("dashboard.importTemplates")}
            >
              <Upload className="h-4 w-4" />
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={onExport}
              title={t("dashboard.exportTemplates")}
            >
              <Download className="h-4 w-4" />
            </Button>
            <ThemeToggle />
            <Button onClick={onCreateNew} className="gap-2" data-tour="create-template">
              <CirclePlus className="h-4 w-4" />
              {t("dashboard.createNew")}
              <kbd className="bg-primary-foreground/20 ml-1 rounded px-1.5 py-0.5 text-[10px] font-medium">
                {MOD_KEY_LABEL} E
              </kbd>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
