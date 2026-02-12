import React from "react";
import ReactDOM from "react-dom/client";
import "../../index.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { generatePrompt } from "@/lib/promptGenerator";
import { sampleTemplates } from "@/lib/sampleData";
import type { Template } from "@/lib/types";
import { PopupHeader } from "../components/popup/PopupHeader";
import { TemplateSelector } from "../components/popup/TemplateSelector";
import { VariableForm } from "../components/popup/VariableForm";
import { LivePromptPreview } from "../components/popup/LivePromptPreview";
import { InjectActions } from "../components/popup/InjectActions";
import { ProTip } from "../components/popup/ProTip";
import { SuccessToast } from "../components/popup/SuccessToast";

function PopupApp() {
  const [templates] = React.useState<Template[]>(sampleTemplates);
  const [selectedId, setSelectedId] = React.useState<string>(sampleTemplates[0].id);
  const [values, setValues] = React.useState<Record<string, unknown>>({});
  const [toastVisible, setToastVisible] = React.useState(false);

  const selectedTemplate = React.useMemo(
    () => templates.find((t) => t.id === selectedId) ?? null,
    [templates, selectedId],
  );

  const prompt = React.useMemo(() => {
    if (!selectedTemplate) return "";
    return generatePrompt(selectedTemplate.template, selectedTemplate.variables, values);
  }, [selectedTemplate, values]);

  const handleSelectTemplate = React.useCallback((id: string) => {
    setSelectedId(id);
    setValues({});
  }, []);

  const handleVariableChange = React.useCallback((key: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleInject = React.useCallback(() => {
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  }, []);

  const handleOpenTemplates = React.useCallback(() => {
    if (chrome?.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "OPEN_DASHBOARD" });
    }
  }, []);

  return (
    <ThemeProvider defaultTheme="dark">
      <TooltipProvider>
        <div className="bg-background text-foreground relative flex w-[420px] flex-col">
          <PopupHeader onOpenTemplates={handleOpenTemplates} onOpenSettings={handleOpenTemplates} />

          <TemplateSelector
            templates={templates}
            selectedId={selectedId}
            onSelect={handleSelectTemplate}
          />

          {selectedTemplate && (
            <>
              <VariableForm
                variables={selectedTemplate.variables}
                values={values}
                onChange={handleVariableChange}
              />

              <LivePromptPreview prompt={prompt} />

              <InjectActions
                prompt={prompt}
                onInjectChatGPT={handleInject}
                onInjectClaude={handleInject}
              />
            </>
          )}

          <ProTip
            title="Pro Tip: Shortcuts"
            description="Press Cmd + Enter to quickly inject into your last used AI tool."
          />

          <SuccessToast
            message="Prompt successfully injected!"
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
