import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Template } from "@/lib/types";

interface TemplateSelectorProps {
  templates: Template[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function TemplateSelector({ templates, selectedId, onSelect }: TemplateSelectorProps) {
  const { t } = useTranslation();
  const popupRoot = typeof document !== "undefined" ? document.getElementById("root") : null;

  return (
    <div className="px-4 py-3">
      <label className="text-primary mb-1.5 block text-[10px] font-semibold tracking-wider uppercase">
        {t("popup.activeTemplate")}
      </label>
      <Select value={selectedId ?? ""} onValueChange={onSelect}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={t("popup.selectTemplate")} />
        </SelectTrigger>
        <SelectContent container={popupRoot}>
          {templates.map((tpl) => (
            <SelectItem key={tpl.id} value={tpl.id}>
              {tpl.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
