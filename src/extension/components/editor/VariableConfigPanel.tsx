import React from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Download,
  GripHorizontal,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { TagRecord, VariableConfig, VariableType } from "@/lib/types";
import { isValidVariableName } from "@/lib/templateParser";
import { cn } from "@/lib/utils";

const TEMPLATE_JSON_MIME = "application/json";

interface VariableConfigPanelProps {
  variables: VariableConfig[];
  onUpdateVariable: (key: string, updates: Partial<VariableConfig>) => void;
  /** Export the currently edited template (full JSON). */
  onExportTemplate?: () => void;
  /** Import a template JSON payload (shape handled by parent). */
  onImportTemplate?: (data: unknown) => void;
  /** Tag IDs assigned to this template. */
  templateTagIds: string[];
  /** All global tags from the registry. */
  globalTags: TagRecord[];
  /** Update the template's tag IDs. */
  onUpdateTemplateTagIds: (tagIds: string[]) => void;
  /** Create a new global tag and return it. */
  onCreateTag: (name: string) => TagRecord;
  className?: string;
}

const variableTypeKeys: { value: VariableType; labelKey: string }[] = [
  { value: "text", labelKey: "editor.textInput" },
  { value: "textarea", labelKey: "editor.textArea" },
  { value: "select", labelKey: "editor.dropdownSelect" },
  { value: "number", labelKey: "editor.number" },
  { value: "boolean", labelKey: "editor.boolean" },
];

function VariableConfigItem({
  variable,
  defaultOpen,
  onUpdate,
}: {
  variable: VariableConfig;
  defaultOpen: boolean;
  onUpdate: (updates: Partial<VariableConfig>) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(defaultOpen);
  const [optionsRaw, setOptionsRaw] = React.useState(() => variable.options?.join(", ") ?? "");
  React.useEffect(() => {
    setOptionsRaw(variable.options?.join(", ") ?? "");
  }, [variable.options]);

  const isInvalidName = !isValidVariableName(variable.key);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors",
            open ? "border-primary bg-primary/5" : "hover:bg-muted/50",
            isInvalidName && "border-amber-500/50",
          )}
        >
          <span className="flex items-center gap-1.5">
            <span className="font-mono text-sm font-medium">{variable.key}</span>
            {isInvalidName && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[220px] text-xs">
                  Invalid name. Use letters, numbers, underscores, or hyphens (must start with a
                  letter).
                </TooltipContent>
              </Tooltip>
            )}
          </span>
          {open ? (
            <ChevronUp className="text-muted-foreground h-4 w-4" />
          ) : (
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="bg-muted/50 border-border mt-2 ml-3 rounded-lg border p-3">
          <div className="space-y-3">
            {/* Variable Type */}
            <div>
              <label className="text-muted-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
                {t("editor.variableType")}
              </label>
              <Select
                value={variable.type}
                onValueChange={(v) => onUpdate({ type: v as VariableType })}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {variableTypeKeys.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {t(opt.labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Display Label */}
            <div>
              <label className="text-muted-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
                {t("editor.displayLabel")}
              </label>
              <Input
                value={variable.label}
                onChange={(e) => onUpdate({ label: e.target.value })}
                className="h-9 text-sm"
              />
            </div>

            {/* Default Value */}
            <div>
              <label className="text-muted-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
                {t("editor.defaultValue")}
              </label>
              <Input
                value={String(variable.defaultValue ?? "")}
                onChange={(e) => onUpdate({ defaultValue: e.target.value })}
                className="h-9 text-sm"
              />
            </div>

            {/* Options (for select type) */}
            {variable.type === "select" && (
              <div>
                <label className="text-muted-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
                  {t("editor.optionsLabel")}
                </label>
                <Textarea
                  value={optionsRaw}
                  onChange={(e) => setOptionsRaw(e.target.value)}
                  onBlur={() => {
                    const parsed = optionsRaw
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    onUpdate({ options: parsed });
                  }}
                  className="min-h-[60px] resize-none text-sm"
                />
              </div>
            )}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function VariableConfigPanel({
  variables,
  onUpdateVariable,
  onExportTemplate,
  onImportTemplate,
  templateTagIds,
  globalTags,
  onUpdateTemplateTagIds,
  onCreateTag,
  className,
}: VariableConfigPanelProps) {
  const { t } = useTranslation();
  const [search, setSearch] = React.useState("");
  const [tagQuery, setTagQuery] = React.useState("");
  const [tagDropdownOpen, setTagDropdownOpen] = React.useState(false);
  const [splitRatio, setSplitRatio] = React.useState(0.5);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const panelBodyRef = React.useRef<HTMLDivElement>(null);

  const handleExport = React.useCallback(() => {
    onExportTemplate?.();
  }, [onExportTemplate]);

  const handleImportClick = React.useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFile = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !onImportTemplate) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string) as unknown;
          onImportTemplate(parsed);
        } catch {
          // Invalid JSON or shape; ignore
        }
      };
      reader.readAsText(file);
    },
    [onImportTemplate],
  );

  const filtered = React.useMemo(() => {
    if (!search.trim()) return variables;
    const q = search.toLowerCase();
    return variables.filter(
      (v) => v.key.toLowerCase().includes(q) || v.label.toLowerCase().includes(q),
    );
  }, [variables, search]);

  const assignedTagSet = React.useMemo(() => new Set(templateTagIds), [templateTagIds]);

  const assignedTags = React.useMemo(
    () => globalTags.filter((t) => assignedTagSet.has(t.id)),
    [globalTags, assignedTagSet],
  );

  const suggestionTags = React.useMemo(() => {
    const q = tagQuery.toLowerCase().trim();
    const unassigned = globalTags.filter((t) => !assignedTagSet.has(t.id));
    if (!q) return unassigned;
    return unassigned.filter((t) => t.name.includes(q));
  }, [globalTags, assignedTagSet, tagQuery]);

  const showCreateOption = React.useMemo(() => {
    const q = tagQuery.toLowerCase().trim();
    if (!q) return false;
    return !globalTags.some((t) => t.name === q);
  }, [globalTags, tagQuery]);

  const handleAssignTag = React.useCallback(
    (tagId: string) => {
      if (!assignedTagSet.has(tagId)) {
        onUpdateTemplateTagIds([...templateTagIds, tagId]);
      }
      setTagQuery("");
      setTagDropdownOpen(false);
    },
    [templateTagIds, assignedTagSet, onUpdateTemplateTagIds],
  );

  const handleRemoveTag = React.useCallback(
    (tagId: string) => {
      onUpdateTemplateTagIds(templateTagIds.filter((id) => id !== tagId));
    },
    [templateTagIds, onUpdateTemplateTagIds],
  );

  const handleCreateAndAssign = React.useCallback(() => {
    const trimmed = tagQuery.trim();
    if (!trimmed) return;
    const record = onCreateTag(trimmed);
    onUpdateTemplateTagIds([...templateTagIds, record.id]);
    setTagQuery("");
    setTagDropdownOpen(false);
  }, [tagQuery, templateTagIds, onCreateTag, onUpdateTemplateTagIds]);

  const handleTagInputKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (showCreateOption) {
          handleCreateAndAssign();
        } else if (suggestionTags.length > 0) {
          handleAssignTag(suggestionTags[0].id);
        }
      }
    },
    [showCreateOption, handleCreateAndAssign, suggestionTags, handleAssignTag],
  );

  const handleTagDropdownOpenChange = React.useCallback((next: boolean) => {
    setTagDropdownOpen(next);
    if (!next) setTagQuery("");
  }, []);

  const handleResizeStart = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      const container = panelBodyRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const startY = e.clientY;
      const startRatio = splitRatio;

      const onMove = (event: MouseEvent) => {
        const delta = event.clientY - startY;
        const height = rect.height || 1;
        const next = Math.min(0.8, Math.max(0.2, startRatio + delta / height));
        setSplitRatio(next);
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [splitRatio],
  );

  return (
    <div className={cn("bg-card flex h-full flex-col border-l", className)}>
      {/* Header */}
      <div className="flex h-24 flex-col justify-between gap-1 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">{t("editor.variables")}</h2>
          <Badge variant="info" className="text-[10px]">
            {t("editor.detected", { count: variables.length })}
          </Badge>
        </div>
        <p className="text-muted-foreground text-[11px]">
          {t("editor.variablesHelpBefore")}{" "}
          <code className="text-variable rounded bg-amber-500/15 px-1 font-mono">
            {"{{variable_name}}"}
          </code>{" "}
          {t("editor.variablesHelpAfter")}
        </p>
      </div>

      {/* Search */}
      <div className="h-16 border-b px-4 py-3">
        <div className="relative flex h-full items-center">
          <Search className="text-muted-foreground absolute left-3 h-3.5 w-3.5" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("editor.searchVariables")}
            className="bg-muted/50 h-9 w-full rounded-lg border-0 pl-9 text-sm shadow-none"
          />
        </div>
      </div>

      {/* Variable List + Tags with resizable separator */}
      <div ref={panelBodyRef} className="flex flex-1 flex-col">
        <div className="min-h-[120px] overflow-hidden" style={{ height: `${splitRatio * 100}%` }}>
          <ScrollArea className="h-full">
            <div className="space-y-2 p-4">
              {filtered.map((v, i) => (
                <VariableConfigItem
                  key={v.key}
                  variable={v}
                  defaultOpen={i === 0}
                  onUpdate={(updates) => onUpdateVariable(v.key, updates)}
                />
              ))}
            </div>
          </ScrollArea>
        </div>

        <div
          className="hover:bg-muted/40 border-border flex h-4 w-full cursor-row-resize items-center justify-center border-y px-4 transition-colors"
          onMouseDown={handleResizeStart}
        >
          <GripHorizontal className="text-muted-foreground h-3 w-3" />
        </div>

        <div
          className="min-h-[120px] overflow-hidden"
          style={{ height: `${(1 - splitRatio) * 100}%` }}
        >
          <ScrollArea className="h-full">
            {/* Tags header */}
            <div className="flex h-24 flex-col justify-between gap-1 border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">{t("editor.tagsLabel")}</h3>
                <Badge variant="info" className="text-[10px]">
                  {assignedTags.length}
                </Badge>
              </div>
              <p className="text-muted-foreground text-[11px]">{t("editor.tagsHelp")}</p>
            </div>

            {/* Tag picker dropdown + assigned tags */}
            <div className="h-16 border-b px-4 py-3">
              <Popover open={tagDropdownOpen} onOpenChange={handleTagDropdownOpenChange}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={tagDropdownOpen}
                    className="bg-muted/50 h-9 w-full justify-between border-0 text-sm font-normal shadow-none"
                  >
                    <span className="text-muted-foreground">{t("editor.searchTags")}</span>
                    <ChevronDown className="text-muted-foreground ml-1 h-3.5 w-3.5 shrink-0" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-full min-w-(--radix-popover-trigger-width) p-0"
                  align="start"
                  sideOffset={4}
                >
                  {/* Search input */}
                  <div className="border-b p-2">
                    <div className="relative">
                      <Search className="text-muted-foreground absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
                      <Input
                        value={tagQuery}
                        onChange={(e) => setTagQuery(e.target.value)}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          handleTagInputKeyDown(e);
                        }}
                        placeholder={t("editor.searchTags")}
                        className="h-9 pl-8 text-sm"
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Results list */}
                  <div className="scrollbar-theme max-h-[180px] overflow-y-auto overscroll-contain p-1">
                    {suggestionTags.length === 0 && !showCreateOption && (
                      <div className="text-muted-foreground py-4 text-center text-xs">
                        {tagQuery.trim() ? t("common.noResults") : t("editor.allTagsAssigned")}
                      </div>
                    )}

                    {suggestionTags.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        role="option"
                        className="hover:bg-accent/50 focus:bg-accent focus:text-accent-foreground flex w-full cursor-pointer items-center rounded-sm px-2.5 py-1.5 text-xs outline-none select-none"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleAssignTag(tag.id);
                        }}
                      >
                        #{tag.name}
                      </button>
                    ))}

                    {showCreateOption && (
                      <button
                        type="button"
                        className="text-primary hover:bg-accent/50 flex w-full cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium outline-none select-none"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleCreateAndAssign();
                        }}
                      >
                        <Plus className="h-3 w-3" />
                        {t("editor.createTag", { name: tagQuery.trim().toLowerCase() })}
                      </button>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            {/* Assigned tags */}
            {assignedTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 px-4 py-3">
                {assignedTags.map((tag) => (
                  <span
                    key={tag.id}
                    className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                  >
                    #{tag.name}
                    <button
                      type="button"
                      className="hover:text-destructive cursor-pointer"
                      onClick={() => handleRemoveTag(tag.id)}
                      aria-label={`Remove ${tag.name}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>

      {/* Footer */}
      <div className="h-16 border-t px-4 py-3">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5 text-xs"
            onClick={handleExport}
            disabled={!onExportTemplate}
          >
            <Download className="h-3 w-3" />
            <span>{t("editor.exportConfig")}</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={TEMPLATE_JSON_MIME}
            className="hidden"
            aria-hidden
            onChange={handleImportFile}
          />
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5 text-xs"
            onClick={handleImportClick}
            disabled={!onImportTemplate}
          >
            <Upload className="h-3 w-3" />
            <span>{t("common.import")}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
