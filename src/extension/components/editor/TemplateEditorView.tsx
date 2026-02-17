import React from "react";
import { useTranslation } from "react-i18next";
import { EditorHeader } from "./EditorHeader";
import { EditorToolbar } from "./EditorToolbar";
import { TemplateTextarea, type TemplateTextareaHandle } from "./TemplateTextarea";
import { VariableConfigPanel } from "./VariableConfigPanel";
import { EditorPreview } from "./EditorPreview";
import { AutoSaveIndicator } from "./AutoSaveIndicator";
import { parseVariables, getInvalidVariables, hasNestedVariables } from "@/lib/templateParser";
import { generatePrompt, generateMultiplePrompts } from "@/lib/promptGenerator";
import { useKeyboardShortcuts } from "@/lib/useKeyboardShortcuts";
import { isSystemVariable } from "@/lib/systemVariables";
import { isGlobalUserVariable } from "@/lib/globalUserVariables";
import { EDITOR_LAYOUT } from "@/lib/constants";
import type { TagRecord, Template, TemplateVersion, VariableConfig } from "@/lib/types";
import type { EditorLayout, GlobalUserVariables } from "@/lib/settings";

interface TemplateEditorViewProps {
  template: Template | null;
  versions?: TemplateVersion[];
  onSave: (template: Template) => void;
  onCancel: () => void;
  /** Global user variables from settings for prompt preview. */
  globalUserVariables?: GlobalUserVariables;
  /** All global tags from the registry. */
  globalTags?: TagRecord[];
  /** Create a new global tag and return it. */
  onCreateTag?: (name: string) => TagRecord;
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
  globalTags = [],
  onCreateTag,
  editorLayout = EDITOR_LAYOUT.VERTICAL,
  onEditorLayoutChange,
}: TemplateEditorViewProps) {
  const { t } = useTranslation();
  const isNew = !template;

  const [name, setName] = React.useState(template?.name ?? "");
  const [templateText, setTemplateText] = React.useState(template?.template ?? "");
  const [variables, setVariables] = React.useState<VariableConfig[]>(template?.variables ?? []);
  const [tagIds, setTagIds] = React.useState<string[]>(template?.tagIds ?? []);
  const [lastSaved, setLastSaved] = React.useState<Date | null>(isNew ? null : new Date());
  const textareaRef = React.useRef<TemplateTextareaHandle>(null);

  // Sync state when template prop changes (e.g. after refresh when templates load async)
  React.useEffect(() => {
    setName(template?.name ?? "");
    setTemplateText(template?.template ?? "");
    setVariables(template?.variables ?? []);
    setTagIds(template?.tagIds ?? []);
    setLastSaved(template ? new Date() : null);
  }, [template?.id]);

  const globalVars = globalUserVariables ?? {};

  // Debounced template text for preview (avoids regenerating on every keystroke)
  const [debouncedText, setDebouncedText] = React.useState(templateText);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedText(templateText), 300);
    return () => clearTimeout(timer);
  }, [templateText]);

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

  const templateWarnings = React.useMemo(() => {
    const warnings: string[] = [];
    if (hasNestedVariables(templateText)) {
      warnings.push(t("editor.nestedVariableWarning"));
    }
    const invalid = getInvalidVariables(templateText);
    if (invalid.length > 0) {
      warnings.push(t("editor.invalidVariableWarning", { names: invalid.join(", ") }));
    }
    return warnings;
  }, [templateText, t]);

  const promptOptions = React.useMemo(
    () => (globalUserVariables ? { globalUserVariables } : undefined),
    [globalUserVariables],
  );

  // Live preview (uses debounced text to avoid re-rendering on every keystroke)
  const previewPrompt = React.useMemo(
    () => generatePrompt(debouncedText, variables, {}, promptOptions),
    [debouncedText, variables, promptOptions],
  );

  // Multi-prompt variants for select variables
  const multiPrompts = React.useMemo(
    () => generateMultiplePrompts(debouncedText, variables, {}, promptOptions),
    [debouncedText, variables, promptOptions],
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
      tagIds,
      category: template?.category,
      isFavorite: template?.isFavorite ?? false,
      createdAt: template?.createdAt ?? now,
      updatedAt: now,
    };
  }, [template, name, templateText, variables, tagIds, t]);

  const handleExportTemplate = React.useCallback(() => {
    const current = buildCurrentTemplate();
    const referencedTags = globalTags.filter((t) => current.tagIds.includes(t.id));
    const safeName = (current.name || "template")
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 40);
    const payload: Record<string, unknown> = {
      version: 1,
      tags: referencedTags,
      templates: [current],
    };
    if (globalUserVariables && Object.keys(globalUserVariables).length > 0) {
      payload.globalUserVariables = globalUserVariables;
    }
    const data = JSON.stringify(payload, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `curlyprompt-template-${safeName || "untitled"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [buildCurrentTemplate, globalTags, globalUserVariables]);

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

  const handleCreateTag = React.useCallback(
    (name: string): TagRecord => {
      if (!onCreateTag) {
        const fallback: TagRecord = {
          id: crypto.randomUUID(),
          name: name.toLowerCase().trim(),
          createdAt: new Date().toISOString(),
        };
        return fallback;
      }
      return onCreateTag(name);
    },
    [onCreateTag],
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
    setTagIds(version.tagIds ?? []);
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
        saveDisabled={templateWarnings.length > 0}
        versions={versions}
        onRestoreVersion={handleRestoreVersion}
        editorLayout={editorLayout}
        onEditorLayoutChange={onEditorLayoutChange}
      />

      <div className="flex flex-1 flex-row overflow-hidden">
        {/* Main content: editor + live preview. Below 2xl always stacked; at 2xl horizontal when editorLayout is horizontal. Variables stay right. */}
        <div
          className={`flex min-w-0 flex-1 flex-col overflow-hidden ${editorLayout === EDITOR_LAYOUT.HORIZONTAL ? "2xl:flex-row" : ""}`}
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
              globalVariableKeys={Object.keys(globalVars)}
              onSelectVariable={handleSelectVariable}
              onInsertIfElse={handleInsertIfElse}
            />

            {templateWarnings.length > 0 && (
              <div className="flex shrink-0 flex-col gap-1 border-b bg-amber-500/5 px-4 py-2">
                {templateWarnings.map((w) => (
                  <p
                    key={w}
                    className="flex items-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-400"
                  >
                    <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    {w}
                  </p>
                ))}
              </div>
            )}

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
            className={editorLayout === EDITOR_LAYOUT.HORIZONTAL ? "shrink-0 border-l" : undefined}
          />
        </div>

        {/* Variable config panel - always on the right */}
        <VariableConfigPanel
          variables={variables}
          onUpdateVariable={handleUpdateVariable}
          onExportTemplate={handleExportTemplate}
          onImportTemplate={handleImportTemplate}
          templateTagIds={tagIds}
          globalTags={globalTags}
          onUpdateTemplateTagIds={setTagIds}
          onCreateTag={handleCreateTag}
          className="w-[320px] shrink-0"
        />
      </div>
    </div>
  );
}
