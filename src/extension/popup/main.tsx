import React from "react";
import ReactDOM from "react-dom/client";
import "../../index.css";
import "../../i18n";
import { useTranslation } from "react-i18next";
import { GripHorizontal } from "lucide-react";
import { THEME } from "@/lib/constants";
import { getSettings, saveSettings, SETTINGS_KEY } from "@/lib/settings";
import { applyLocaleFromSettings } from "../../i18n";
import { ThemeProvider } from "@/components/theme-provider";
import { Spinner } from "@/components/ui/spinner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { generatePrompt } from "@/lib/promptGenerator";
import { useTemplateStore } from "@/lib/useTemplateStore";
import { PopupHeader } from "../components/popup/PopupHeader";
import { usePopupTour } from "@/hooks/use-popup-tour";
import { TemplateSelector } from "../components/popup/TemplateSelector";
import { SuccessToast } from "../components/popup/SuccessToast";
import type { InjectTarget } from "../components/popup/InjectActions";

const VariableForm = React.lazy(() =>
  import("../components/popup/VariableForm").then((m) => ({ default: m.VariableForm })),
);
const LivePromptPreview = React.lazy(() =>
  import("../components/popup/LivePromptPreview").then((m) => ({
    default: m.LivePromptPreview,
  })),
);
const InjectActions = React.lazy(() =>
  import("../components/popup/InjectActions").then((m) => ({ default: m.InjectActions })),
);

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
  const [toastVariant, setToastVariant] = React.useState<"success" | "error">("success");
  const [toastMessage, setToastMessage] = React.useState("");
  const [injectTarget, setInjectTarget] = React.useState<InjectTarget>(null);
  const [settings, setSettings] = React.useState<Awaited<ReturnType<typeof getSettings>> | null>(
    null,
  );
  const [bottomPanelRatio, setBottomPanelRatio] = React.useState(0.35);
  const popupBodyRef = React.useRef<HTMLDivElement>(null);

  const handleResizeStart = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      const container = popupBodyRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const startY = e.clientY;
      const startRatio = bottomPanelRatio;

      const onMove = (event: MouseEvent) => {
        const delta = event.clientY - startY;
        const height = rect.height || 1;
        const next = Math.min(0.6, Math.max(0.2, startRatio - delta / height));
        setBottomPanelRatio(next);
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [bottomPanelRatio],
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

  // Connect a named port so the background can track panel open/close state
  React.useEffect(() => {
    if (typeof chrome?.runtime?.connect !== "function") return;
    const port = chrome.runtime.connect({ name: "side-panel" });
    const listener = (msg: { type: string }) => {
      if (msg.type === "CLOSE") window.close();
    };
    port.onMessage.addListener(listener);
    return () => {
      port.disconnect();
    };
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

  const showToast = React.useCallback((variant: "success" | "error", message: string) => {
    setToastVariant(variant);
    setToastMessage(message);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  }, []);

  const handleInject = React.useCallback(
    (promptToInject: string) => {
      if (!chrome?.runtime?.sendMessage || !promptToInject.trim()) return;
      chrome.runtime.sendMessage(
        { type: "INJECT_PROMPT", prompt: promptToInject },
        (response: { ok: boolean; error?: string } | undefined) => {
          if (chrome.runtime.lastError || !response?.ok) {
            const error =
              response?.error ?? chrome.runtime.lastError?.message ?? t("popup.injectFailed");
            showToast("error", error);
          } else {
            showToast("success", t("popup.promptInjected"));
          }
        },
      );
    },
    [showToast, t],
  );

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

  const handleOpenTour = React.useCallback(() => {
    if (chrome?.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "OPEN_DASHBOARD", tour: true });
    }
  }, []);

  const handleThemeChange = React.useCallback((theme: "dark" | "light" | "system") => {
    void saveSettings({ theme }).catch(() => {});
  }, []);

  const { startTour: startPopupTour } = usePopupTour({
    settings,
    onOpenDashboardTour: handleOpenTour,
  });

  // Wait for settings so theme and locale are applied before first paint (single source of truth).
  if (settings === null) {
    return (
      <div className="bg-background flex h-full min-h-[280px] w-full min-w-[280px] items-center justify-center">
        <Spinner />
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
        <div
          ref={popupBodyRef}
          className="bg-background text-foreground relative flex h-full min-h-0 w-full max-w-full min-w-[280px] flex-col overflow-hidden"
        >
          <PopupHeader
            onOpenTemplates={handleOpenTemplates}
            onOpenSettings={handleOpenSettings}
            onOpenTour={startPopupTour}
          />
          <div className="scrollbar-theme min-h-0 flex-1 overflow-y-auto">
            <TemplateSelector
              templates={templates}
              selectedId={selectedId}
              onSelect={handleSelectTemplate}
            />
            {selectedTemplate && (
              <React.Suspense fallback={null}>
                <VariableForm
                  variables={selectedTemplate.variables}
                  values={values}
                  onChange={handleVariableChange}
                />
              </React.Suspense>
            )}
          </div>

          {selectedTemplate && (
            <React.Suspense fallback={null}>
              <div
                className="hover:bg-muted/40 border-border flex h-4 w-full shrink-0 cursor-row-resize items-center justify-center border-y px-4 transition-colors"
                onMouseDown={handleResizeStart}
              >
                <GripHorizontal className="text-muted-foreground h-3 w-3" />
              </div>
              <div
                className="flex min-h-[120px] shrink-0 flex-col overflow-hidden"
                style={{ flex: `0 0 ${bottomPanelRatio * 100}%` }}
              >
                <div className="scrollbar-theme flex min-h-0 flex-1 flex-col overflow-hidden">
                  <LivePromptPreview prompt={prompt} className="flex min-h-0 flex-1 flex-col" />
                </div>
                <InjectActions
                  prompt={prompt}
                  injectTarget={injectTarget}
                  onInject={handleInject}
                />
              </div>
            </React.Suspense>
          )}

          <SuccessToast
            message={toastMessage}
            visible={toastVisible}
            variant={toastVariant}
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
