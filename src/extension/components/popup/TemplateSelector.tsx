import { useTranslation } from "react-i18next";
import { Combobox } from "@/components/ui/combobox";
import type { Template } from "@/lib/types";

interface TemplateSelectorProps {
  templates: Template[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function TemplateSelector({ templates, selectedId, onSelect }: TemplateSelectorProps) {
  const { t } = useTranslation();

  const options = templates.map((tpl) => ({ value: tpl.id, label: tpl.name }));

  return (
    <div className="px-4 py-3" data-tour="template-selector">
      <label
        htmlFor="template-select"
        className="text-primary mb-1.5 block text-[10px] font-semibold tracking-wider uppercase"
      >
        {t("popup.activeTemplate")}
      </label>
      <Combobox
        id="template-select"
        options={options}
        value={selectedId}
        onValueChange={onSelect}
        placeholder={t("popup.selectTemplate")}
        searchPlaceholder={t("popup.searchTemplate")}
        emptyMessage={t("popup.noTemplatesFound")}
        aria-label={t("popup.activeTemplate")}
      />
    </div>
  );
}
