import React from "react";
import { ChevronDown, ChevronUp, Pin, Search } from "lucide-react";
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

interface VariableConfigPanelProps {
  variables: VariableConfig[];
  onUpdateVariable: (key: string, updates: Partial<VariableConfig>) => void;
  className?: string;
}

const variableTypeOptions: { value: VariableType; label: string }[] = [
  { value: "text", label: "Text Input" },
  { value: "textarea", label: "Text Area" },
  { value: "select", label: "Dropdown Select" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Boolean" },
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
  const [open, setOpen] = React.useState(defaultOpen);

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
        <div className="space-y-3 px-1 pt-3 pb-1">
          {/* Variable Type */}
          <div>
            <label className="text-muted-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
              Variable Type
            </label>
            <Select
              value={variable.type}
              onValueChange={(v) => onUpdate({ type: v as VariableType })}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {variableTypeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Display Label */}
          <div>
            <label className="text-muted-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
              Display Label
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
              Default Value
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
                Options (comma separated)
              </label>
              <Textarea
                value={variable.options?.join(", ") ?? ""}
                onChange={(e) =>
                  onUpdate({
                    options: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="min-h-[60px] resize-none text-sm"
              />
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function VariableConfigPanel({
  variables,
  onUpdateVariable,
  className,
}: VariableConfigPanelProps) {
  const [search, setSearch] = React.useState("");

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
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">Variables</h2>
          <Badge variant="info" className="text-[10px]">
            {variables.length} Detected
          </Badge>
        </div>
        <Button variant="ghost" size="icon-sm" className="h-6 w-6">
          <Pin className="h-3 w-3" />
        </Button>
      </div>

      {/* Search */}
      <div className="border-b px-4 py-2">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search variables..."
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
          Variables are detected automatically using the{" "}
          <code className="bg-muted text-variable rounded px-1 font-mono">{"{{name}}"}</code>{" "}
          syntax. Configuration is saved per template.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs">
            <span>Copy Config</span>
          </Button>
          <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs">
            <span>Import</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
