import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import type { Template } from "@/lib/types";

interface TemplateSelectorProps {
  templates: Template[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function TemplateSelector({ templates, selectedId, onSelect }: TemplateSelectorProps) {
  const { t } = useTranslation();

  return (
    <div className="px-4 py-3">
      <label
        htmlFor="template-select"
        className="text-primary mb-1.5 block text-[10px] font-semibold tracking-wider uppercase"
      >
        {t("popup.activeTemplate")}
      </label>
      <div className="relative">
        <select
          id="template-select"
          value={selectedId ?? ""}
          onChange={(e) => onSelect(e.target.value)}
          className="border-input bg-background placeholder:text-muted-foreground invalid:text-muted-foreground focus:ring-ring w-full cursor-pointer appearance-none rounded-md border px-3 py-2 pr-8 text-sm shadow-sm focus:ring-2 focus:outline-none focus:ring-inset disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={t("popup.activeTemplate")}
          style={{ height: "2.5rem" }}
        >
          <option value="" disabled>
            {t("popup.selectTemplate")}
          </option>
          {templates.map((tpl) => (
            <option key={tpl.id} value={tpl.id}>
              {tpl.name}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 opacity-50"
          aria-hidden
        />
      </div>
    </div>
  );
}
