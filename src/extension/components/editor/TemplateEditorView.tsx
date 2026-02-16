import React from "react";
import { useTranslation } from "react-i18next";
import { EditorHeader } from "./EditorHeader";
import { EditorToolbar } from "./EditorToolbar";
import { TemplateTextarea, type TemplateTextareaHandle } from "./TemplateTextarea";
import { VariableConfigPanel } from "./VariableConfigPanel";
import { EditorPreview } from "./EditorPreview";
import { AutoSaveIndicator } from "./AutoSaveIndicator";
import { parseVariables } from "@/lib/templateParser";
import { generatePrompt, generateMultiplePrompts } from "@/lib/promptGenerator";
import { useKeyboardShortcuts } from "@/lib/useKeyboardShortcuts";
import { isSystemVariable } from "@/lib/systemVariables";
import { isGlobalUserVariable } from "@/lib/globalUserVariables";
import { EDITOR_LAYOUT } from "@/lib/constants";
import type { Template, TemplateVersion, VariableConfig } from "@/lib/types";
import type { EditorLayout, GlobalTags, GlobalUserVariables } from "@/lib/settings";

interface TemplateEditorViewProps {
  template: Template | null;
  versions?: TemplateVersion[];
  onSave: (template: Template) => void;
  onCancel: () => void;
  /** Global user variables from settings for prompt preview. */
  globalUserVariables?: GlobalUserVariables;
  /** Global tags from settings, shared across templates. */
  globalTags?: GlobalTags;
  /** Persist updates to global tags. */
  onGlobalTagsChange?: (tags: GlobalTags) => void;
  /** Editor layout: vertical (side-by-side) or horizontal (stacked). */
  editorLayout?: EditorLayout;
  /** Called when user toggles layout; parent should persist. */
  onEditorLayoutChange?: (layout: EditorLayout) => void;
}

export function TemplateEditorView({
  template,
  versions = [],
  onSave,
  onCancel,
  globalUserVariables,
  globalTags,
  onGlobalTagsChange,
  editorLayout = EDITOR_LAYOUT.VERTICAL,
  onEditorLayoutChange,
}: TemplateEditorViewProps) {
  const { t } = useTranslation();
  const isNew = !template;

  const [name, setName] = React.useState(template?.name ?? "");
  const [templateText, setTemplateText] = React.useState(template?.template ?? "");
  const [variables, setVariables] = React.useState<VariableConfig[]>(template?.variables ?? []);
  const [lastSaved, setLastSaved] = React.useState<Date | null>(isNew ? null : new Date());
  const textareaRef = React.useRef<TemplateTextareaHandle>(null);

  // Sync state when template prop changes (e.g. after refresh when templates load async)
  React.useEffect(() => {
    setName(template?.name ?? "");
    setTemplateText(template?.template ?? "");
    setVariables(template?.variables ?? []);
    setLastSaved(template ? new Date() : null);
  }, [template?.id]);

  const globalVars = globalUserVariables ?? {};

  // Auto-detect variables from template text (exclude system and global vars - they auto-resolve)
  const detectedKeys = React.useMemo(() => {
    const keys = parseVariables(templateText);
    return keys.filter((k) => !isSystemVariable(k) && !isGlobalUserVariable(k, globalVars));
  }, [templateText, globalVars]);

  // Sync variable configs with detected keys
  React.useEffect(() => {
    setVariables((prev) => {
      const existingMap = new Map(prev.map((v) => [v.key, v]));
      return detectedKeys.map(
        (key) =>
          existingMap.get(key) ?? {
            key,
            label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
            type: "text" as const,
            required: false,
          },
      );
    });
  }, [detectedKeys]);

  // Word and character count
  const wordCount = React.useMemo(() => {
    const words = templateText.trim().split(/\s+/);
    return templateText.trim() ? words.length : 0;
  }, [templateText]);

  const charCount = templateText.length;

  const promptOptions = React.useMemo(
    () => (globalUserVariables ? { globalUserVariables } : undefined),
    [globalUserVariables],
  );

  // Live preview
  const previewPrompt = React.useMemo(
    () => generatePrompt(templateText, variables, {}, promptOptions),
    [templateText, variables, promptOptions],
  );

  // Multi-prompt variants for select variables
  const multiPrompts = React.useMemo(
    () => generateMultiplePrompts(templateText, variables, {}, promptOptions),
    [templateText, variables, promptOptions],
  );

  const handleUpdateVariable = React.useCallback(
    (key: string, updates: Partial<VariableConfig>) => {
      setVariables((prev) => prev.map((v) => (v.key === key ? { ...v, ...updates } : v)));
    },
    [],
  );

  const handleImportConfig = React.useCallback((imported: VariableConfig[]) => {
    const byKey = new Map(imported.map((c) => [c.key, c]));
    setVariables((prev) =>
      prev.map((v) => {
        const next = byKey.get(v.key);
        return next ? { ...v, ...next, key: v.key } : v;
      }),
    );
  }, []);

  const buildCurrentTemplate = React.useCallback((): Template => {
    const now = new Date().toISOString();
    return {
      id: template?.id ?? crypto.randomUUID(),
      source: "local",
      name: name || t("editor.untitledTemplate"),
      description: template?.description ?? "",
      template: templateText,
      variables,
      tags: template?.tags ?? [],
      category: template?.category,
      isFavorite: template?.isFavorite ?? false,
      createdAt: template?.createdAt ?? now,
      updatedAt: now,
    };
  }, [template, name, templateText, variables, t]);

  const handleExportTemplate = React.useCallback(() => {
    const current = buildCurrentTemplate();
    const safeName = (current.name || "template")
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 40);
    const data = JSON.stringify({ version: 1, template: current }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `curlyprompt-template-${safeName || "untitled"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [buildCurrentTemplate]);

  const handleImportTemplate = React.useCallback((payload: unknown) => {
    if (!payload || typeof payload !== "object") return;

    let tpl: Partial<Template> | null = null;

    if ("template" in (payload as any) && typeof (payload as any).template === "string") {
      tpl = payload as Partial<Template>;
    } else if (
      "templates" in (payload as any) &&
      Array.isArray((payload as any).templates) &&
      (payload as any).templates.length > 0
    ) {
      tpl = (payload as any).templates[0] as Partial<Template>;
    } else if (Array.isArray(payload) && payload.length > 0) {
      tpl = payload[0] as Partial<Template>;
    }

    if (!tpl) return;

    setName(String(tpl.name ?? ""));
    setTemplateText(String(tpl.template ?? ""));
    if (Array.isArray(tpl.variables)) {
      setVariables(tpl.variables as VariableConfig[]);
    } else {
      setVariables([]);
    }
  }, []);

  const handleUpdateTags = React.useCallback(
    (tags: string[]) => {
      onGlobalTagsChange?.(tags);
    },
    [onGlobalTagsChange],
  );

  // Auto-save simulation
  React.useEffect(() => {
    if (!templateText.trim()) return;
    const timer = setTimeout(() => {
      setLastSaved(new Date());
    }, 2000);
    return () => clearTimeout(timer);
  }, [templateText, variables]);

  const handleSave = React.useCallback(() => {
    onSave(buildCurrentTemplate());
  }, [buildCurrentTemplate, onSave]);

  const handleRestoreVersion = React.useCallback((version: TemplateVersion) => {
    setName(version.name);
    setTemplateText(version.template);
    setVariables(version.variables);
  }, []);

  const handleBold = React.useCallback(() => {
    textareaRef.current?.wrapSelection("**", "**");
  }, []);

  const handleItalic = React.useCallback(() => {
    textareaRef.current?.wrapSelection("*", "*");
  }, []);

  const handleUnderline = React.useCallback(() => {
    textareaRef.current?.wrapSelection("__", "__");
  }, []);

  const handleInsertVariable = React.useCallback(() => {
    textareaRef.current?.insertAtCursor("{{variable_name}}");
  }, []);

  const handleSelectVariable = React.useCallback((variableName: string) => {
    textareaRef.current?.insertAtCursor(`{{${variableName}}}`);
  }, []);

  const handleInsertIfElse = React.useCallback(() => {
    textareaRef.current?.insertAtCursor("{{#if var}}\n  \n{{else}}\n  \n{{/if}}");
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts(
    React.useMemo(
      () => ({
        "mod+s": handleSave,
        escape: onCancel,
      }),
      [handleSave, onCancel],
    ),
  );

  return (
    <div className="flex h-full flex-col">
      <EditorHeader
        templateName={name}
        isNew={isNew}
        onCancel={onCancel}
        onSave={handleSave}
        versions={versions}
        onRestoreVersion={handleRestoreVersion}
        editorLayout={editorLayout}
        onEditorLayoutChange={onEditorLayoutChange}
      />

      <div className="flex flex-1 overflow-hidden flex-row">
        {/* Main content: editor + live preview. Below 2xl always stacked; at 2xl horizontal when editorLayout is horizontal. Variables stay right. */}
        <div
          className={`flex min-w-0 flex-1 overflow-hidden flex-col ${editorLayout === EDITOR_LAYOUT.HORIZONTAL ? "2xl:flex-row" : ""}`}
        >
          {/* Editor section */}
          <div
            className={
              editorLayout === EDITOR_LAYOUT.HORIZONTAL
                ? "flex min-h-0 min-w-0 flex-1 flex-col 2xl:min-w-0"
                : "flex min-h-0 flex-1 flex-col"
            }
          >
            {/* Title - above toolbar */}
            <div className="h-12 shrink-0 border-b px-4 py-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("editor.templateNamePlaceholder")}
                className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-lg font-semibold focus:outline-none"
              />
            </div>

            <EditorToolbar
              wordCount={wordCount}
              charCount={charCount}
              onBold={handleBold}
              onItalic={handleItalic}
              onUnderline={handleUnderline}
              onInsertVariable={handleInsertVariable}
              variables={variables.map((v) => v.key)}
              onSelectVariable={handleSelectVariable}
              onInsertIfElse={handleInsertIfElse}
            />

            <TemplateTextarea
              ref={textareaRef}
              value={templateText}
              onChange={setTemplateText}
              className="flex-1"
            />

            <div className="flex shrink-0 items-center justify-center border-t px-4 py-2">
              <AutoSaveIndicator lastSaved={lastSaved} />
            </div>

          </div>

          {/* Live preview: below 2xl always stacked; at 2xl side-by-side when editorLayout is horizontal (resize matches via CSS in EditorPreview) */}
          <EditorPreview
            prompt={previewPrompt}
            multiPrompts={multiPrompts}
            editorLayout={editorLayout}
            className={
              editorLayout === EDITOR_LAYOUT.HORIZONTAL
                ? "shrink-0 border-l"
                : undefined
            }
          />
        </div>

        {/* Variable config panel - always on the right, unchanged */}
        <VariableConfigPanel
          variables={variables}
          onUpdateVariable={handleUpdateVariable}
          onExportTemplate={handleExportTemplate}
          onImportTemplate={handleImportTemplate}
          tags={globalTags ?? []}
          onUpdateTags={handleUpdateTags}
          className="w-[320px] shrink-0"
        />
      </div>
    </div>
  );
}
