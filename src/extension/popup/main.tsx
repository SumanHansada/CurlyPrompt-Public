import React from "react";
import ReactDOM from "react-dom/client";
import "../../index.css";
import "../../i18n";
import { useTranslation } from "react-i18next";
import { THEME } from "@/lib/constants";
import { getSettings, saveSettings, SETTINGS_KEY } from "@/lib/settings";
import { applyLocaleFromSettings } from "../../i18n";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { generatePrompt } from "@/lib/promptGenerator";
import { useTemplateStore } from "@/lib/useTemplateStore";
import { PopupHeader } from "../components/popup/PopupHeader";
import { TemplateSelector } from "../components/popup/TemplateSelector";
import { VariableForm } from "../components/popup/VariableForm";
import { LivePromptPreview } from "../components/popup/LivePromptPreview";
import { InjectActions, type InjectTarget } from "../components/popup/InjectActions";
import { SuccessToast } from "../components/popup/SuccessToast";

function getInjectTargetFromUrl(url: string | undefined): InjectTarget {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes("chatgpt.com") || host.includes("openai.com")) return "chatgpt";
    if (host.includes("claude.ai")) return "claude";
    if (host.includes("gemini.google.com")) return "gemini";
  } catch {
    // ignore
  }
  return null;
}

function PopupApp() {
  const { t } = useTranslation();
  const { templates, loading } = useTemplateStore();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [values, setValues] = React.useState<Record<string, unknown>>({});
  const [toastVisible, setToastVisible] = React.useState(false);
  const [injectTarget, setInjectTarget] = React.useState<InjectTarget>(null);
  const [settings, setSettings] = React.useState<Awaited<ReturnType<typeof getSettings>> | null>(
    null,
  );

  const refreshInjectTarget = React.useCallback(() => {
    if (typeof chrome?.tabs?.query !== "function") return;
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      setInjectTarget(getInjectTargetFromUrl(tabs[0]?.url));
    });
  }, []);

  React.useEffect(() => {
    getSettings().then(async (s) => {
      await applyLocaleFromSettings(s);
      setSettings(s);
    });
  }, []);

  // Sync theme and locale when settings change elsewhere (e.g. dashboard)
  React.useEffect(() => {
    if (typeof chrome?.storage?.onChanged?.addListener !== "function") return;
    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string,
    ) => {
      if (areaName !== "local" || !changes[SETTINGS_KEY]) return;
      getSettings().then(async (s) => {
        await applyLocaleFromSettings(s);
        setSettings(s);
      });
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  React.useEffect(() => {
    refreshInjectTarget();
  }, [refreshInjectTarget]);

  React.useEffect(() => {
    if (typeof chrome?.tabs?.onActivated?.addListener !== "function") return;
    const listener = () => refreshInjectTarget();
    chrome.tabs.onActivated.addListener(listener);
    return () => chrome.tabs.onActivated.removeListener(listener);
  }, [refreshInjectTarget]);

  React.useEffect(() => {
    if (typeof chrome?.tabs?.onUpdated?.addListener !== "function") return;
    const listener = (_tabId: number, changeInfo: { url?: string }) => {
      if (changeInfo.url) refreshInjectTarget();
    };
    chrome.tabs.onUpdated.addListener(listener);
    return () => chrome.tabs.onUpdated.removeListener(listener);
  }, [refreshInjectTarget]);

  // Auto-select first template once loaded
  React.useEffect(() => {
    if (!loading && templates.length > 0 && !selectedId) {
      setSelectedId(templates[0].id);
    }
  }, [loading, templates, selectedId]);

  const selectedTemplate = React.useMemo(
    () => templates.find((t) => t.id === selectedId) ?? null,
    [templates, selectedId],
  );

  const prompt = React.useMemo(() => {
    if (!selectedTemplate) return "";
    const options = settings?.globalUserVariables
      ? { globalUserVariables: settings.globalUserVariables }
      : undefined;
    return generatePrompt(selectedTemplate.template, selectedTemplate.variables, values, options);
  }, [selectedTemplate, values, settings]);

  const handleSelectTemplate = React.useCallback((id: string) => {
    setSelectedId(id);
    setValues({});
  }, []);

  const handleVariableChange = React.useCallback((key: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleInject = React.useCallback((promptToInject: string) => {
    if (chrome?.runtime?.sendMessage && promptToInject.trim()) {
      chrome.runtime.sendMessage({ type: "INJECT_PROMPT", prompt: promptToInject });
    }
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  }, []);

  const handleOpenTemplates = React.useCallback(() => {
    if (chrome?.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "OPEN_DASHBOARD" });
    }
  }, []);

  const handleOpenSettings = React.useCallback(() => {
    if (chrome?.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "OPEN_SETTINGS" });
    }
  }, []);

  const handleThemeChange = React.useCallback((theme: "dark" | "light" | "system") => {
    void saveSettings({ theme }).catch(() => {});
  }, []);

  // Wait for settings so theme and locale are applied before first paint (single source of truth).
  if (settings === null) {
    return (
      <div className="bg-background text-foreground flex h-full min-h-[280px] w-full min-w-[280px] items-center justify-center">
        <p className="text-muted-foreground text-sm">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <ThemeProvider
      defaultTheme={THEME.DARK}
      initialTheme={settings.theme}
      onThemeChange={handleThemeChange}
    >
      <TooltipProvider>
        <div className="bg-background text-foreground relative flex h-full min-h-0 w-full max-w-full min-w-[280px] flex-col overflow-hidden">
          <div className="scrollbar-theme min-h-0 flex-1 overflow-y-auto">
            <PopupHeader
              onOpenTemplates={handleOpenTemplates}
              onOpenSettings={handleOpenSettings}
            />
            <TemplateSelector
              templates={templates}
              selectedId={selectedId}
              onSelect={handleSelectTemplate}
            />
            {selectedTemplate && (
              <VariableForm
                variables={selectedTemplate.variables}
                values={values}
                onChange={handleVariableChange}
              />
            )}
          </div>

          {selectedTemplate && (
            <div className="flex shrink-0 flex-col border-t">
              <LivePromptPreview prompt={prompt} />
              <InjectActions prompt={prompt} injectTarget={injectTarget} onInject={handleInject} />
            </div>
          )}

          <SuccessToast
            message={t("popup.promptInjected")}
            visible={toastVisible}
            onDismiss={() => setToastVisible(false)}
          />
        </div>
      </TooltipProvider>
    </ThemeProvider>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <PopupApp />
    </React.StrictMode>,
  );
}
