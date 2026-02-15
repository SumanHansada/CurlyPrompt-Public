import React from "react";
import { useTranslation } from "react-i18next";
import { Settings2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { VariableConfig } from "@/lib/types";

interface VariableFormProps {
  variables: VariableConfig[];
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}

function VariableField({
  variable,
  value,
  onChange,
}: {
  variable: VariableConfig;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const { t } = useTranslation();
  const stringValue = value !== undefined && value !== null ? String(value) : "";

  switch (variable.type) {
    case "select":
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{variable.label}</label>
            <Badge variant="warning" className="font-mono text-[10px]">
              {`{{${variable.key}}}`}
            </Badge>
          </div>
          <Select value={stringValue || undefined} onValueChange={(v) => onChange(v)}>
            <SelectTrigger className="h-9 text-sm">
              <SelectValue placeholder={`Select ${variable.label.toLowerCase()}...`} />
            </SelectTrigger>
            <SelectContent>
              {variable.options?.map((opt) => (
                <SelectItem key={opt} value={opt} className="text-sm">
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );

    case "textarea":
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{variable.label}</label>
            <Badge variant="warning" className="font-mono text-[10px]">
              {`{{${variable.key}}}`}
            </Badge>
          </div>
          <Textarea
            value={stringValue}
            onChange={(e) => onChange(e.target.value)}
            placeholder={variable.description ?? `Enter ${variable.label.toLowerCase()}...`}
            className="min-h-[80px] resize-none text-sm"
          />
        </div>
      );

    case "number": {
      const numValue = Number(value) || Number(variable.defaultValue) || 500;
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{variable.label}</label>
            <Badge variant="warning" className="font-mono text-[10px]">
              {`{{${variable.key}}}`}
            </Badge>
          </div>
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0 flex-1">
              <Slider
                value={[numValue]}
                onValueChange={([v]) => onChange(v)}
                min={100}
                max={2000}
                step={100}
              />
            </div>
            <span className="text-muted-foreground w-14 shrink-0 text-right text-sm tabular-nums">
              {numValue}
            </span>
          </div>
          <div className="text-muted-foreground flex justify-between text-xs">
            <span>{t("popup.sliderShort")}</span>
            <span>{t("popup.sliderMedium")}</span>
            <span>{t("popup.sliderLong")}</span>
          </div>
        </div>
      );
    }

    case "boolean":
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{variable.label}</label>
            <Badge variant="warning" className="font-mono text-[10px]">
              {`{{${variable.key}}}`}
            </Badge>
          </div>
          <ToggleGroup
            type="single"
            value={stringValue || "true"}
            onValueChange={(v) => {
              if (v) onChange(v === "true");
            }}
          >
            <ToggleGroupItem value="true" size="sm" className="text-xs">
              {t("common.yes")}
            </ToggleGroupItem>
            <ToggleGroupItem value="false" size="sm" className="text-xs">
              {t("common.no")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      );

    default:
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{variable.label}</label>
            <Badge variant="warning" className="font-mono text-[10px]">
              {`{{${variable.key}}}`}
            </Badge>
          </div>
          <Input
            value={stringValue}
            onChange={(e) => onChange(e.target.value)}
            placeholder={variable.description ?? `Enter ${variable.label.toLowerCase()}...`}
            className="text-sm"
          />
        </div>
      );
  }
}

export function VariableForm({ variables, values, onChange }: VariableFormProps) {
  const { t } = useTranslation();

  if (variables.length === 0) {
    return (
      <div className="text-muted-foreground px-4 py-6 text-center text-sm">
        {t("popup.noVariables")}
      </div>
    );
  }

  return (
    <div className="px-4 py-3">
      <div className="mb-3 flex items-center gap-2">
        <Settings2 className="text-primary h-4 w-4" />
        <h2 className="text-sm font-semibold">{t("popup.configureVariables")}</h2>
        <span className="text-muted-foreground ml-auto text-xs">
          {t("popup.variablesDetected", { count: variables.length })}
        </span>
      </div>
      <ScrollArea className="max-h-[320px]">
        <div className="space-y-4">
          {variables.map((v) => (
            <VariableField
              key={v.key}
              variable={v}
              value={values[v.key] ?? v.defaultValue}
              onChange={(val) => onChange(v.key, val)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
