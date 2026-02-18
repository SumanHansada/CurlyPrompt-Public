import React from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  BookOpen,
  Braces,
  PenLine,
  PanelRight,
  Library,
  Zap,
  ArrowDownUp,
  Settings2,
  Keyboard,
  type LucideIcon,
} from "lucide-react";
import { ThemeToggle } from "../shared/ThemeToggle";

function DocSection({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-input bg-card rounded-lg border p-6">
      <header className="mb-4 flex items-center gap-3">
        <Icon className="text-primary h-5 w-5 shrink-0" />
        <h2 className="text-foreground text-base font-semibold">{title}</h2>
      </header>
      <div className="text-muted-foreground space-y-3 pl-8 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

const B = (props: { children?: React.ReactNode }) => (
  <strong className="text-foreground">{props.children}</strong>
);
const C = (props: { children?: React.ReactNode }) => (
  <code className="bg-muted rounded px-1.5 py-0.5">{props.children}</code>
);

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-foreground font-medium">{children}</p>;
}

const SYSTEM_VARIABLES = [
  "current_date",
  "current_day",
  "current_month",
  "current_year",
  "timezone",
  "device",
  "platform",
];

const transComponents = { b: <B />, c: <C /> };

export function HelpDocsView() {
  const { t } = useTranslation();
  const d = (key: string) => t(`docs.${key}`);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="bg-background flex h-16 shrink-0 items-center justify-between border-b px-6">
        <h1 className="text-foreground text-lg font-semibold">{t("dashboard.helpDocs")}</h1>
        <ThemeToggle size="sm" />
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="scrollbar-theme flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {/* Getting Started */}
            <DocSection icon={BookOpen} title={d("gettingStartedTitle")}>
              <p>
                <Trans
                  i18nKey="docs.gettingStartedP1"
                  components={transComponents}
                  values={{ syntax: "{{variable}}" }}
                />
              </p>
              <p>
                <Trans i18nKey="docs.gettingStartedP2" components={transComponents} />
              </p>
              <Label>{d("gettingStartedWorkflow")}</Label>
              <ol className="list-inside list-decimal space-y-1 pl-1">
                <li>{d("gettingStartedStep1")}</li>
                <li>{d("gettingStartedStep2")}</li>
                <li>{d("gettingStartedStep3")}</li>
              </ol>
            </DocSection>

            {/* Templates & Variables */}
            <DocSection icon={Braces} title={d("templatesVarsTitle")}>
              <p>
                <Trans
                  i18nKey="docs.templatesVarsDesc"
                  components={transComponents}
                  values={{ syntax: "{{variable_name}}" }}
                />
              </p>

              <Label>{d("varTypesTitle")}</Label>
              <ul className="list-inside list-disc space-y-1 pl-1">
                <li>
                  <B>{d("varTypeText")}</B> — {d("varTypeTextDesc")}
                </li>
                <li>
                  <B>{d("varTypeTextArea")}</B> — {d("varTypeTextAreaDesc")}
                </li>
                <li>
                  <B>{d("varTypeDropdown")}</B> — {d("varTypeDropdownDesc")}
                </li>
                <li>
                  <B>{d("varTypeNumber")}</B> — {d("varTypeNumberDesc")}
                </li>
                <li>
                  <B>{d("varTypeBoolean")}</B> — {d("varTypeBooleanDesc")}
                </li>
              </ul>

              <Label>{d("systemVarsTitle")}</Label>
              <div className="flex flex-wrap gap-1.5">
                {SYSTEM_VARIABLES.map((v) => (
                  <code key={v} className="bg-muted rounded px-1.5 py-0.5 text-xs">
                    {`{{${v}}}`}
                  </code>
                ))}
              </div>

              <Label>{d("globalVarsTitle")}</Label>
              <p>
                <Trans
                  i18nKey="docs.globalVarsDesc"
                  components={transComponents}
                  values={{
                    v1: "{{company_name}}",
                    v2: "{{brand_voice}}",
                    v3: "{{default_tone}}",
                  }}
                />
              </p>

              <Label>{d("conditionalsTitle")}</Label>
              <p>{d("conditionalsDesc")}</p>
              <code className="bg-muted block rounded p-3 text-xs leading-relaxed">
                {"{{#if variable}}"}
                <br />
                {"  "}
                {d("conditionalsShown")}
                <br />
                {"{{else}}"}
                <br />
                {"  "}
                {d("conditionalsFallback")}
                <br />
                {"{{/if}}"}
              </code>

              <Label>{d("resolutionTitle")}</Label>
              <p>{d("resolutionDesc")}</p>
            </DocSection>

            {/* Template Editor */}
            <DocSection icon={PenLine} title={d("editorTitle")}>
              <p>{d("editorDesc")}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <B>{d("editorAutoDetect")}</B> —{" "}
                  <Trans
                    i18nKey="docs.editorAutoDetectDesc"
                    components={transComponents}
                    values={{ syntax: "{{var}}" }}
                  />
                </li>
                <li>
                  <B>{d("editorVarConfig")}</B> — {d("editorVarConfigDesc")}
                </li>
                <li>
                  <B>{d("editorToolbar")}</B> — {d("editorToolbarDesc")}
                </li>
                <li>
                  <B>{d("editorTags")}</B> — {d("editorTagsDesc")}
                </li>
                <li>
                  <B>{d("editorLivePreview")}</B> — {d("editorLivePreviewDesc")}
                </li>
                <li>
                  <B>{d("editorMultiPrompt")}</B> — {d("editorMultiPromptDesc")}
                </li>
                <li>
                  <B>{d("editorVersionHistory")}</B> — {d("editorVersionHistoryDesc")}
                </li>
                <li>
                  <B>{d("editorLayout")}</B> — {d("editorLayoutDesc")}
                </li>
              </ul>
            </DocSection>

            {/* Popup (Side Panel) */}
            <DocSection icon={PanelRight} title={d("popupTitle")}>
              <p>{d("popupDesc")}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <B>{d("popupSelector")}</B> — {d("popupSelectorDesc")}
                </li>
                <li>
                  <B>{d("popupVarForm")}</B> — {d("popupVarFormDesc")}
                </li>
                <li>
                  <B>{d("popupLivePreview")}</B> — {d("popupLivePreviewDesc")}
                </li>
                <li>
                  <B>{d("popupInject")}</B> — {d("popupInjectDesc")}
                </li>
                <li>
                  <B>{d("popupCopy")}</B> — {d("popupCopyDesc")}
                </li>
              </ul>
            </DocSection>

            {/* Library & Collections */}
            <DocSection icon={Library} title={d("libraryTitle")}>
              <p>{d("libraryDesc")}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <B>{d("libraryGridList")}</B> — {d("libraryGridListDesc")}
                </li>
                <li>
                  <B>{d("librarySearch")}</B> — {d("librarySearchDesc")} (
                  <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ K</kbd>)
                </li>
                <li>
                  <B>{d("libraryFavorites")}</B> — {d("libraryFavoritesDesc")}
                </li>
                <li>
                  <B>{d("libraryRecent")}</B> — {d("libraryRecentDesc")}
                </li>
                <li>
                  <B>{d("libraryCollections")}</B> — {d("libraryCollectionsDesc")}
                </li>
                <li>
                  <B>{d("libraryTags")}</B> — {d("libraryTagsDesc")}
                </li>
                <li>
                  <B>{d("libraryDragDrop")}</B> — {d("libraryDragDropDesc")}
                </li>
              </ul>
            </DocSection>

            {/* AI Tool Injection */}
            <DocSection icon={Zap} title={d("injectionTitle")}>
              <p>{d("injectionDesc")}</p>
              <Label>{d("injectionSupportedTitle")}</Label>
              <ul className="list-inside list-disc space-y-1 pl-1">
                <li>
                  <B>{d("injectionChatGPT")}</B> — {d("injectionChatGPTDesc")}
                </li>
                <li>
                  <B>{d("injectionClaude")}</B> — {d("injectionClaudeDesc")}
                </li>
                <li>
                  <B>{d("injectionGemini")}</B> — {d("injectionGeminiDesc")}
                </li>
              </ul>
              <p>{d("injectionDetection")}</p>
            </DocSection>

            {/* Import & Export */}
            <DocSection icon={ArrowDownUp} title={d("importExportTitle")}>
              <p>{d("importExportDesc")}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <B>{d("exportAll")}</B> — {d("exportAllDesc")}
                </li>
                <li>
                  <B>{d("exportSingle")}</B> — {d("exportSingleDesc")}
                </li>
                <li>
                  <B>{d("importTemplates")}</B> — {d("importTemplatesDesc")}
                </li>
              </ul>
            </DocSection>

            {/* Settings Overview */}
            <DocSection icon={Settings2} title={d("settingsTitle")}>
              <p>{d("settingsDesc")}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <B>{d("settingsTheme")}</B> — {d("settingsThemeDesc")}
                </li>
                <li>
                  <B>{d("settingsLibraryView")}</B> — {d("settingsLibraryViewDesc")}
                </li>
                <li>
                  <B>{d("settingsLocalization")}</B> — {d("settingsLocalizationDesc")}
                </li>
                <li>
                  <B>{d("settingsGlobalVars")}</B> — {d("settingsGlobalVarsDesc")}
                </li>
                <li>
                  <B>{d("settingsGoogleDrive")}</B> — {d("settingsGoogleDriveDesc")}
                </li>
                <li>
                  <B>{d("settingsLocalStorage")}</B> — {d("settingsLocalStorageDesc")}
                </li>
                <li>
                  <B>{d("settingsExportClear")}</B> — {d("settingsExportClearDesc")}
                </li>
              </ul>
            </DocSection>

            {/* Keyboard Shortcuts */}
            <DocSection icon={Keyboard} title={d("shortcutsTitle")}>
              <div className="border-input overflow-hidden rounded-lg border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-input bg-muted/30 border-b">
                      <th className="text-foreground px-4 py-2.5 text-left font-medium">
                        {d("shortcutsColShortcut")}
                      </th>
                      <th className="text-foreground px-4 py-2.5 text-left font-medium">
                        {d("shortcutsColContext")}
                      </th>
                      <th className="text-foreground px-4 py-2.5 text-left font-medium">
                        {d("shortcutsColAction")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-input divide-y">
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ / Ctrl + K</kbd>
                      </td>
                      <td className="px-4 py-2.5">{d("shortcutsContextDashboard")}</td>
                      <td className="px-4 py-2.5">{d("shortcutFocusSearch")}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ / Ctrl + E</kbd>
                      </td>
                      <td className="px-4 py-2.5">{d("shortcutsContextDashboard")}</td>
                      <td className="px-4 py-2.5">{d("shortcutCreateTemplate")}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ / Ctrl + S</kbd>
                      </td>
                      <td className="px-4 py-2.5">{d("shortcutsContextEditor")}</td>
                      <td className="px-4 py-2.5">{d("shortcutSaveTemplate")}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">Escape</kbd>
                      </td>
                      <td className="px-4 py-2.5">{d("shortcutsContextEditor")}</td>
                      <td className="px-4 py-2.5">{d("shortcutCancel")}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </DocSection>
          </div>
        </div>
      </div>
    </div>
  );
}
