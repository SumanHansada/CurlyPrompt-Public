import React from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp, Download, Pin, Search, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { VariableConfig, VariableType } from "@/lib/types";
import { cn } from "@/lib/utils";

const VARIABLE_CONFIG_MIME = "application/json";
const EXPORT_FILENAME = "variable-config.json";

function isVariableConfigArray(value: unknown): value is VariableConfig[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        "key" in item &&
        typeof (item as VariableConfig).key === "string" &&
        "label" in item &&
        "type" in item &&
        "required" in item,
    )
  );
}

interface VariableConfigPanelProps {
  variables: VariableConfig[];
  onUpdateVariable: (key: string, updates: Partial<VariableConfig>) => void;
  /** Called when user imports a config file; parent should merge by key into current variables. */
  onImportConfig?: (config: VariableConfig[]) => void;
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

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors",
            open ? "border-primary bg-primary/5" : "hover:bg-muted/50",
          )}
        >
          <span className="font-mono text-sm font-medium">{variable.key}</span>
          {open ? (
            <ChevronUp className="text-muted-foreground h-4 w-4" />
          ) : (
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="bg-muted/40 border-border mt-2 ml-3 rounded-lg border p-3">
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
  onImportConfig,
  className,
}: VariableConfigPanelProps) {
  const { t } = useTranslation();
  const [search, setSearch] = React.useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleExport = React.useCallback(() => {
    const blob = new Blob([JSON.stringify(variables, null, 2)], {
      type: VARIABLE_CONFIG_MIME,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = EXPORT_FILENAME;
    a.click();
    URL.revokeObjectURL(url);
  }, [variables]);

  const handleImportClick = React.useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFile = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !onImportConfig) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string) as unknown;
          if (isVariableConfigArray(parsed)) onImportConfig(parsed);
        } catch {
          // Invalid JSON or shape; ignore
        }
      };
      reader.readAsText(file);
    },
    [onImportConfig],
  );

  const filtered = React.useMemo(() => {
    if (!search.trim()) return variables;
    const q = search.toLowerCase();
    return variables.filter(
      (v) => v.key.toLowerCase().includes(q) || v.label.toLowerCase().includes(q),
    );
  }, [variables, search]);

  return (
    <div className={cn("bg-card flex h-full flex-col border-l", className)}>
      {/* Header */}
      <div className="flex h-12 items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">{t("editor.variables")}</h2>
          <Badge variant="info" className="text-[10px]">
            {t("editor.detected", { count: variables.length })}
          </Badge>
        </div>
        <Button variant="ghost" size="icon-sm" className="h-6 w-6">
          <Pin className="h-3 w-3" />
        </Button>
      </div>

      {/* Search */}
      <div className="h-12 border-b px-4 py-2">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("editor.searchVariables")}
            className="h-8 pl-8 text-xs"
          />
        </div>
      </div>

      {/* Variable List */}
      <ScrollArea className="flex-1">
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

      {/* Footer */}
      <div className="border-t px-4 py-3">
        <p className="text-muted-foreground mb-2 text-[11px]">
          {t("editor.variablesHelpBefore")}{" "}
          <code className="bg-muted text-variable rounded px-1 font-mono">{"{{name}}"}</code>{" "}
          {t("editor.variablesHelpAfter")}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5 text-xs"
            onClick={handleExport}
          >
            <Download className="h-3 w-3" />
            <span>{t("editor.exportConfig")}</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={VARIABLE_CONFIG_MIME}
            className="hidden"
            aria-hidden
            onChange={handleImportFile}
          />
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5 text-xs"
            onClick={handleImportClick}
            disabled={!onImportConfig}
          >
            <Upload className="h-3 w-3" />
            <span>{t("common.import")}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
