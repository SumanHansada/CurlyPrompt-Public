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
import type { Template, TemplateVersion, VariableConfig } from "@/lib/types";
import type { GlobalUserVariables } from "@/lib/settings";

interface TemplateEditorViewProps {
  template: Template | null;
  versions?: TemplateVersion[];
  onSave: (template: Template) => void;
  onCancel: () => void;
  /** Global user variables from settings for prompt preview. */
  globalUserVariables?: GlobalUserVariables;
}

export function TemplateEditorView({
  template,
  versions = [],
  onSave,
  onCancel,
  globalUserVariables,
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

  // Auto-save simulation
  React.useEffect(() => {
    if (!templateText.trim()) return;
    const timer = setTimeout(() => {
      setLastSaved(new Date());
    }, 2000);
    return () => clearTimeout(timer);
  }, [templateText, variables]);

  const handleSave = React.useCallback(() => {
    const now = new Date().toISOString();
    onSave({
      id: template?.id ?? crypto.randomUUID(),
      source: "local",
      name: name || t("editor.untitledTemplate"),
      description: "",
      template: templateText,
      variables,
      tags: template?.tags ?? [],
      category: template?.category,
      isFavorite: template?.isFavorite ?? false,
      createdAt: template?.createdAt ?? now,
      updatedAt: now,
    });
  }, [template, name, templateText, variables, onSave]);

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
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Editor panel */}
        <div className="flex flex-1 flex-col">
          {/* Title - above toolbar */}
          <div className="h-12 border-b px-4 py-2">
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

          <div className="flex items-center justify-center border-t px-4 py-2">
            <AutoSaveIndicator lastSaved={lastSaved} />
          </div>

          <EditorPreview prompt={previewPrompt} multiPrompts={multiPrompts} />

          {/* Bottom padding */}
          <div className="h-4 shrink-0" />
        </div>

        {/* Variable config panel */}
        <VariableConfigPanel
          variables={variables}
          onUpdateVariable={handleUpdateVariable}
          onImportConfig={handleImportConfig}
          className="w-[320px] shrink-0"
        />
      </div>
    </div>
  );
}
