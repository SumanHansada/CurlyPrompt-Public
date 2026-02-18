import React from "react";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { GoogleDriveIcon } from "@hugeicons/core-free-icons";
import {
  LayoutGrid,
  List,
  Monitor,
  Moon,
  Palette,
  Sun,
  LayoutList,
  RefreshCw,
  Database,
  Shield,
  BarChart3,
  CirclePlus,
  CloudUpload,
  Download,
  Trash2,
  Globe,
  User,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
import { Input } from "@/components/ui/input";
import { EDITOR_LAYOUT, LIBRARY_VIEW, THEME, type LibraryView } from "@/lib/constants";
import {
  getSettings,
  saveSettings,
  type AppSettings,
  type GlobalUserVariables,
} from "@/lib/settings";
import { LOCALE_OPTIONS } from "@/lib/localeOptions";
import { exportTemplatesAsJSON } from "@/lib/templateIO";
import { useTemplateStore } from "@/lib/useTemplateStore";
import { SuccessToast } from "../popup/SuccessToast";
import { ThemeToggle } from "../shared/ThemeToggle";
import {
  ThemeToggler,
  type ThemeSelection,
} from "@/components/animate-ui/primitives/effects/theme-toggler";

interface SettingsViewProps {
  onExport?: () => void;
  initialSettings?: AppSettings | null;
  onSettingsChange?: (settings: AppSettings) => void;
  onAfterSave?: () => void;
  /** Whether the user is signed in with Google. */
  isSignedIn?: boolean;
  /** Trigger Google sign-in from the Connect button. */
  onSignIn?: () => void;
}

export function SettingsView({
  onExport,
  initialSettings = null,
  onSettingsChange,
  onAfterSave,
  isSignedIn = false,
  onSignIn,
}: SettingsViewProps) {
  const { t } = useTranslation();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { templates, tags } = useTemplateStore();

  const [settings, setSettings] = React.useState<AppSettings>(
    () =>
      initialSettings ?? {
        libraryView: LIBRARY_VIEW.GRID,
        browserLocalStorageEnabled: true,
        anonymousAnalytics: false,
        googleDriveConnected: false,
        userLocale: undefined,
        globalUserVariables: {},
        theme: THEME.DARK,
        editorLayout: EDITOR_LAYOUT.VERTICAL,
        hasCompletedOnboarding: false,
      },
  );
  const [saveStatus, setSaveStatus] = React.useState<"idle" | "saving" | "saved">("idle");
  const [toastVisible, setToastVisible] = React.useState(false);
  const [localStorageWarningOpen, setLocalStorageWarningOpen] = React.useState(false);
  const [globalVarDialogOpen, setGlobalVarDialogOpen] = React.useState(false);
  const [newVarKey, setNewVarKey] = React.useState("");
  const [newVarValue, setNewVarValue] = React.useState("");
  const [editingVarKey, setEditingVarKey] = React.useState<string | null>(null);
  const [varSavedToastVisible, setVarSavedToastVisible] = React.useState(false);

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
      exportTemplatesAsJSON(templates, tags, settings?.globalUserVariables);
    }
  }, [onExport, templates, tags, settings?.globalUserVariables]);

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
      globalUserVariables: {},
      theme: THEME.DARK,
      editorLayout: EDITOR_LAYOUT.VERTICAL,
      hasCompletedOnboarding: false,
    });
    window.location.reload();
  }, []);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="bg-background flex h-16 shrink-0 items-center justify-between border-b px-6">
        <h1 className="text-foreground text-lg font-semibold">{t("settings.title")}</h1>
        <ThemeToggle size="sm" />
      </header>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="scrollbar-theme flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {/* General — parent border; parent icon no border; child icons bordered */}
            <section className="border-input bg-card rounded-lg border p-6">
              <header className="mb-4 flex flex-col gap-1">
                <div className="flex flex-row items-center gap-3">
                  <LayoutList className="text-primary h-5 w-5 shrink-0" />
                  <h2 className="text-foreground text-base font-semibold">
                    {t("settings.general")}
                  </h2>
                </div>
                <p className="text-muted-foreground pl-8 text-sm">
                  {t("settings.generalDescription")}
                </p>
              </header>
              <div className="space-y-3">
                <div className="bg-card border-input flex flex-col items-start gap-4 rounded-lg border p-4 xl:flex-row xl:items-center xl:justify-between">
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
                  <ThemeToggler theme={theme} resolvedTheme={resolvedTheme} setTheme={setTheme}>
                    {({ toggleTheme }) => (
                      <ToggleGroup
                        type="single"
                        value={theme}
                        onValueChange={(v) => {
                          if (v) toggleTheme(v as ThemeSelection);
                        }}
                        className="bg-muted/50"
                        size="default"
                      >
                        <ToggleGroupItem value={THEME.DARK} size="sm" className="gap-1.5 px-3">
                          <Moon className="h-4 w-4" />
                          {t("settings.dark")}
                        </ToggleGroupItem>
                        <ToggleGroupItem value={THEME.LIGHT} size="sm" className="gap-1.5 px-3">
                          <Sun className="h-4 w-4" />
                          {t("settings.light")}
                        </ToggleGroupItem>
                        <ToggleGroupItem value={THEME.SYSTEM} size="sm" className="gap-1.5 px-3">
                          <Monitor className="h-4 w-4" />
                          {t("settings.system")}
                        </ToggleGroupItem>
                      </ToggleGroup>
                    )}
                  </ThemeToggler>
                </div>
                <div className="bg-card border-input flex flex-col items-start gap-4 rounded-lg border p-4 xl:flex-row xl:items-center xl:justify-between">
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
                  <ToggleGroup
                    type="single"
                    value={settings.libraryView}
                    onValueChange={(v) => {
                      if (v === LIBRARY_VIEW.GRID || v === LIBRARY_VIEW.LIST)
                        handleLibraryViewChange(v);
                    }}
                    className="bg-muted/50"
                    size="default"
                  >
                    <ToggleGroupItem value={LIBRARY_VIEW.GRID} size="sm" className="gap-1.5 px-3">
                      <LayoutGrid className="h-4 w-4" />
                      {t("settings.grid")}
                    </ToggleGroupItem>
                    <ToggleGroupItem value={LIBRARY_VIEW.LIST} size="sm" className="gap-1.5 px-3">
                      <List className="h-4 w-4" />
                      {t("settings.list")}
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="bg-card border-input flex flex-col items-start gap-4 rounded-lg border p-4 xl:flex-row xl:items-center xl:justify-between">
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
                  <div className="shrink-0 xl:self-end">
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
                {/* Global User Variables */}
                <div className="bg-card border-input flex flex-col items-start justify-between gap-4 rounded-lg border p-4">
                  <div className="flex w-full flex-col items-start justify-between gap-4 xl:flex-row xl:justify-between">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                        <User className="text-muted-foreground h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{t("settings.globalUserVariables")}</p>
                        <p className="text-muted-foreground text-xs">
                          {t("settings.globalUserVariablesDescription")}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="h-9 min-w-0 shrink-0 px-3"
                      onClick={() => {
                        setEditingVarKey(null);
                        setNewVarKey("");
                        setNewVarValue("");
                        setGlobalVarDialogOpen(true);
                      }}
                    >
                      <CirclePlus className="h-4 w-4" />
                      {t("settings.addVariable")}
                    </Button>
                  </div>
                  {Object.keys(settings.globalUserVariables ?? {}).length > 0 && (
                    <div className="mt-4 w-full min-w-0">
                      <div className="grid w-full gap-x-4 gap-y-2 text-sm">
                        <div className="text-muted-foreground grid grid-cols-[1fr_1fr_auto_auto] gap-x-4 px-1 text-sm font-medium">
                          <span>{t("settings.variableKey")}</span>
                          <span>{t("settings.variableValue")}</span>
                          <span className="w-8" />
                          <span className="w-8" />
                        </div>
                        {Object.entries(settings.globalUserVariables ?? {}).map(([key, value]) => (
                          <div
                            key={key}
                            className="border-input grid grid-cols-[1fr_1fr_auto_auto] items-center gap-x-4 rounded border px-2 py-1.5"
                          >
                            <code className="text-muted-foreground border-input min-w-0 truncate border-r pr-3 text-sm">
                              {`{{${key}}}`}
                            </code>
                            <span className="text-foreground border-input min-w-0 truncate border-r pr-3 text-sm">
                              {value}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 cursor-pointer"
                              onClick={() => {
                                setEditingVarKey(key);
                                setNewVarKey(key);
                                setNewVarValue(value);
                                setGlobalVarDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:bg-destructive/10 h-8 w-8 cursor-pointer"
                              onClick={() => {
                                setSettings((prev) => {
                                  const next = { ...(prev.globalUserVariables ?? {}) };
                                  delete next[key];
                                  return { ...prev, globalUserVariables: next };
                                });
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Dialog open={globalVarDialogOpen} onOpenChange={setGlobalVarDialogOpen}>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>{t("settings.addGlobalVariable")}</DialogTitle>
                      <DialogDescription>
                        {t("settings.addGlobalVariableDescription")}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div>
                        <label
                          htmlFor="varKey"
                          className="text-muted-foreground mb-1 block text-xs"
                        >
                          {t("settings.variableKey")}
                        </label>
                        <Input
                          id="varKey"
                          placeholder="default_tone"
                          value={newVarKey}
                          onChange={(e) =>
                            setNewVarKey(e.target.value.toLowerCase().replace(/\s+/g, "_"))
                          }
                          className="border-input"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="varValue"
                          className="text-muted-foreground mb-1 block text-xs"
                        >
                          {t("settings.variableValue")}
                        </label>
                        <Input
                          id="varValue"
                          placeholder={t("settings.variableValuePlaceholder")}
                          value={newVarValue}
                          onChange={(e) => setNewVarValue(e.target.value)}
                          className="border-input"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setGlobalVarDialogOpen(false)}>
                        {t("common.cancel")}
                      </Button>
                      <Button
                        onClick={() => {
                          const k = newVarKey.trim();
                          if (!k) return;
                          const nextVars = { ...(settings.globalUserVariables ?? {}) };
                          if (editingVarKey && editingVarKey !== k) {
                            delete nextVars[editingVarKey];
                          }
                          nextVars[k] = newVarValue;
                          const updated = { ...settings, globalUserVariables: nextVars };
                          setSettings(updated);
                          saveSettings({ globalUserVariables: nextVars }).catch(() => {});
                          onSettingsChange?.(updated);
                          setVarSavedToastVisible(true);
                          setTimeout(() => setVarSavedToastVisible(false), 2000);
                          setGlobalVarDialogOpen(false);
                          setEditingVarKey(null);
                          setNewVarKey("");
                          setNewVarValue("");
                        }}
                      >
                        {t("settings.saveVariable")}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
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
                  {isSignedIn && (
                    <span className="bg-success/15 text-success shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium tracking-wide uppercase">
                      {t("settings.connected")}
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground pl-8 text-sm">
                  {t("settings.syncAndStorageDescription")}
                </p>
              </header>
              <div className="space-y-3">
                <div className="bg-card border-input flex flex-col gap-4 rounded-lg border p-4 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="border-input flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                      <HugeiconsIcon
                        icon={GoogleDriveIcon}
                        size={16}
                        className="text-muted-foreground"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{t("settings.googleDriveAutoSync")}</p>
                      <p className="text-muted-foreground text-xs">
                        {t("settings.googleDriveAutoSyncDescription")}
                      </p>
                    </div>
                  </div>
                  {isSignedIn ? (
                    <span className="text-muted-foreground shrink-0 text-xs">
                      {t("settings.active")}
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      className="h-9 min-w-[140px] shrink-0 gap-1.5"
                      onClick={onSignIn}
                    >
                      <CloudUpload className="h-4 w-4" />
                      {t("settings.connectGoogleDrive")}
                    </Button>
                  )}
                </div>
                <div className="bg-card border-input flex items-start gap-4 rounded-lg border p-4">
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
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 min-w-[120px] gap-2"
                    disabled={!isSignedIn}
                  >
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
                <div className="bg-card border-input flex items-start gap-4 rounded-lg border p-4">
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
          </div>
        </div>
        {/* Sticky Save Settings */}
        <div className="bg-background min-h-16 border-t px-6 py-3">
          <div className="mx-auto flex max-w-3xl justify-end">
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
      <SuccessToast
        message={t("settings.variableSaved")}
        visible={varSavedToastVisible}
        onDismiss={() => setVarSavedToastVisible(false)}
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
