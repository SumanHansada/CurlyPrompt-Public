import React from "react";
import { useTranslation } from "react-i18next";
import {
  LayoutGrid,
  List,
  Palette,
  LayoutList,
  RefreshCw,
  Database,
  Cloud,
  Shield,
  BarChart3,
  Download,
  Trash2,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTheme } from "@/components/theme-provider";
import { LIBRARY_VIEW, type LibraryView } from "@/lib/constants";
import { getSettings, saveSettings, type AppSettings } from "@/lib/settings";
import { LOCALE_OPTIONS } from "@/lib/localeOptions";
import { exportTemplatesAsJSON } from "@/lib/templateIO";
import { useTemplateStore } from "@/lib/useTemplateStore";
import { cn } from "@/lib/utils";
import { SuccessToast } from "../popup/SuccessToast";

interface SettingsViewProps {
  onExport?: () => void;
  initialSettings?: AppSettings | null;
  onSettingsChange?: (settings: AppSettings) => void;
  onAfterSave?: () => void;
}

export function SettingsView({
  onExport,
  initialSettings = null,
  onSettingsChange,
  onAfterSave,
}: SettingsViewProps) {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { templates } = useTemplateStore();

  const [settings, setSettings] = React.useState<AppSettings>(
    () =>
      initialSettings ?? {
        libraryView: LIBRARY_VIEW.GRID,
        browserLocalStorageEnabled: true,
        anonymousAnalytics: false,
        googleDriveConnected: false,
        userLocale: undefined,
      },
  );
  const [saveStatus, setSaveStatus] = React.useState<"idle" | "saving" | "saved">("idle");
  const [toastVisible, setToastVisible] = React.useState(false);
  const [localStorageWarningOpen, setLocalStorageWarningOpen] = React.useState(false);

  React.useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    } else {
      getSettings().then(setSettings);
    }
  }, [initialSettings]);

  const handleSave = React.useCallback(async () => {
    setSaveStatus("saving");
    try {
      await saveSettings(settings);
      onSettingsChange?.(settings);
      setSaveStatus("saved");
      setToastVisible(true);
      setTimeout(() => {
        onAfterSave?.();
      }, 1200);
    } catch {
      setSaveStatus("idle");
    }
  }, [settings, onSettingsChange, onAfterSave]);

  const handleLibraryViewChange = React.useCallback((view: LibraryView) => {
    setSettings((prev) => ({ ...prev, libraryView: view }));
  }, []);

  const handleBrowserLocalStorageChange = React.useCallback((checked: boolean) => {
    if (checked) {
      setSettings((prev) => ({ ...prev, browserLocalStorageEnabled: true }));
      return;
    }
    setLocalStorageWarningOpen(true);
  }, []);

  const confirmDisableLocalStorage = React.useCallback(() => {
    setSettings((prev) => ({ ...prev, browserLocalStorageEnabled: false }));
    setLocalStorageWarningOpen(false);
  }, []);

  const handleExport = React.useCallback(() => {
    if (onExport) {
      onExport();
    } else {
      exportTemplatesAsJSON(templates);
    }
  }, [onExport, templates]);

  const handleClearAllLocalData = React.useCallback(() => {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.clear();
    }
    try {
      window.localStorage.clear();
    } catch {
      /* empty */
    }
    setSettings({
      libraryView: LIBRARY_VIEW.GRID,
      browserLocalStorageEnabled: true,
      anonymousAnalytics: false,
      googleDriveConnected: false,
      userLocale: undefined,
    });
    window.location.reload();
  }, []);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <header className="bg-background flex items-center border-b px-6 py-3">
        <h1 className="text-foreground text-lg font-semibold">{t("settings.title")}</h1>
      </header>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* General — parent border; parent icon no border; child icons bordered */}
          <section className="border-input bg-card rounded-lg border p-6">
            <header className="mb-4 flex flex-col gap-1">
              <div className="flex flex-row items-center gap-3">
                <LayoutList className="text-primary h-5 w-5 shrink-0" />
                <h2 className="text-foreground text-base font-semibold">{t("settings.general")}</h2>
              </div>
              <p className="text-muted-foreground pl-8 text-sm">
                {t("settings.generalDescription")}
              </p>
            </header>
            <div className="space-y-3">
              <div className="bg-card border-input flex items-center justify-between gap-4 rounded-lg border p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                    <Palette className="text-muted-foreground h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("settings.theme")}</p>
                    <p className="text-muted-foreground text-xs">
                      {t("settings.themeDescription")}
                    </p>
                  </div>
                </div>
                <div className="border-input bg-muted/30 flex shrink-0 gap-0.5 rounded-lg border p-0.5">
                  <Button
                    variant={theme === "dark" ? "default" : "ghost"}
                    size="sm"
                    className="h-9 min-w-[72px] px-3"
                    onClick={() => setTheme("dark")}
                  >
                    Dark
                  </Button>
                  <Button
                    variant={theme === "light" ? "default" : "ghost"}
                    size="sm"
                    className="h-9 min-w-[72px] px-3"
                    onClick={() => setTheme("light")}
                  >
                    Light
                  </Button>
                </div>
              </div>
              <div className="bg-card border-input flex items-center justify-between gap-4 rounded-lg border p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                    <LayoutGrid className="text-muted-foreground h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("settings.libraryView")}</p>
                    <p className="text-muted-foreground text-xs">
                      {t("settings.libraryViewDescription")}
                    </p>
                  </div>
                </div>
                <div className="border-input bg-muted/30 flex shrink-0 gap-0.5 rounded-lg border p-0.5">
                  <button
                    type="button"
                    onClick={() => handleLibraryViewChange(LIBRARY_VIEW.GRID)}
                    className={cn(
                      "flex h-9 min-w-[72px] items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                      settings.libraryView === LIBRARY_VIEW.GRID
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                    {t("settings.grid")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLibraryViewChange(LIBRARY_VIEW.LIST)}
                    className={cn(
                      "flex h-9 min-w-[72px] items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                      settings.libraryView === LIBRARY_VIEW.LIST
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <List className="h-4 w-4" />
                    {t("settings.list")}
                  </button>
                </div>
              </div>
              <div className="bg-card border-input flex items-center justify-between gap-4 rounded-lg border p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                    <Globe className="text-muted-foreground h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("settings.localization")}</p>
                    <p className="text-muted-foreground text-xs">
                      {t("settings.localizationDescription")}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 self-end">
                  <Select
                    value={settings.userLocale ?? "auto"}
                    onValueChange={(value) =>
                      setSettings((prev) => ({
                        ...prev,
                        userLocale: value === "auto" ? undefined : value,
                      }))
                    }
                  >
                    <SelectTrigger className="border-input min-w-[220px]">
                      <SelectValue placeholder={t("settings.selectLanguage")} />
                    </SelectTrigger>
                    <SelectContent align="end">
                      <SelectItem value="auto">{t("settings.localeAuto")}</SelectItem>
                      {LOCALE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </section>

          {/* Sync & Storage — parent border; parent icon no border; child icons bordered */}
          <section className="border-input bg-card rounded-lg border p-6">
            <header className="mb-4 flex flex-col gap-1">
              <div className="flex flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <RefreshCw className="text-primary h-5 w-5 shrink-0" />
                  <h2 className="text-foreground text-base font-semibold">
                    {t("settings.syncAndStorage")}
                  </h2>
                </div>
                <span className="bg-success/15 text-success shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium tracking-wide uppercase">
                  {t("settings.lastSynced")} 2m ago
                </span>
              </div>
              <p className="text-muted-foreground pl-8 text-sm">
                {t("settings.syncAndStorageDescription")}
              </p>
            </header>
            <div className="space-y-3">
              <div className="bg-card border-input flex items-center justify-between gap-4 rounded-lg border p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                    <Cloud className="text-muted-foreground h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("settings.googleDriveAutoSync")}</p>
                    <p className="text-muted-foreground text-xs">
                      {t("settings.googleDriveAutoSyncDescription")}
                    </p>
                  </div>
                </div>
                {!settings.googleDriveConnected ? (
                  <Button
                    size="sm"
                    className="h-9 min-w-[140px] shrink-0"
                    onClick={() => setSettings((prev) => ({ ...prev, googleDriveConnected: true }))}
                  >
                    {t("settings.connectGoogleDrive")}
                  </Button>
                ) : (
                  <span className="text-muted-foreground shrink-0 text-xs">
                    {t("settings.active")}
                  </span>
                )}
              </div>
              <div className="bg-card border-input flex items-center justify-between gap-4 rounded-lg border p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                    <Database className="text-muted-foreground h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("settings.browserLocalStorage")}</p>
                    <p className="text-muted-foreground text-xs">
                      {t("settings.browserLocalStorageDescription")}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={settings.browserLocalStorageEnabled}
                  onCheckedChange={handleBrowserLocalStorageChange}
                  className="shrink-0"
                />
              </div>
              <div className="flex justify-end rounded-lg border border-transparent p-1">
                <Button variant="outline" size="sm" className="h-9 min-w-[120px] gap-2">
                  <RefreshCw className="h-4 w-4" />
                  {t("settings.syncNow")}
                </Button>
              </div>
            </div>
          </section>

          {/* Privacy & Data — parent border; parent icon no border; child icons bordered */}
          <section className="border-input bg-card rounded-lg border p-6">
            <header className="mb-4 flex flex-col gap-1">
              <div className="flex flex-row items-center gap-3">
                <Shield className="text-primary h-5 w-5 shrink-0" />
                <h2 className="text-foreground text-base font-semibold">
                  {t("settings.privacyAndData")}
                </h2>
              </div>
              <p className="text-muted-foreground pl-8 text-sm">
                {t("settings.privacyAndDataDescription")}
              </p>
            </header>
            <div className="space-y-3">
              <div className="bg-card border-input flex items-center justify-between gap-4 rounded-lg border p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                    <BarChart3 className="text-muted-foreground h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("settings.anonymousAnalytics")}</p>
                    <p className="text-muted-foreground text-xs">
                      {t("settings.anonymousAnalyticsDescription")}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={settings.anonymousAnalytics}
                  onCheckedChange={(checked) =>
                    setSettings((prev) => ({ ...prev, anonymousAnalytics: checked }))
                  }
                  className="shrink-0"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 min-w-[180px] gap-2"
                  onClick={handleExport}
                >
                  <Download className="h-4 w-4" />
                  {t("settings.exportTemplates")}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="h-9 min-w-[180px] gap-2"
                  onClick={handleClearAllLocalData}
                >
                  <Trash2 className="h-4 w-4" />
                  {t("settings.clearAllLocalData")}
                </Button>
              </div>
            </div>
          </section>

          {/* Save Settings — bottom most, after all three sections */}
          <div className="flex justify-end pt-2">
            <Button
              size="sm"
              className="h-9 min-w-[140px]"
              onClick={handleSave}
              disabled={saveStatus === "saving"}
            >
              {saveStatus === "saving"
                ? "..."
                : saveStatus === "saved"
                  ? t("settings.settingsSaved")
                  : t("settings.saveSettings")}
            </Button>
          </div>
        </div>
      </div>

      <SuccessToast
        message={t("settings.settingsSaved")}
        visible={toastVisible}
        onDismiss={() => setToastVisible(false)}
      />

      <Dialog open={localStorageWarningOpen} onOpenChange={setLocalStorageWarningOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("settings.browserLocalStorageWarningTitle")}</DialogTitle>
            <DialogDescription>
              {t("settings.browserLocalStorageWarningDescription")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLocalStorageWarningOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                confirmDisableLocalStorage();
              }}
            >
              {t("common.yes")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
