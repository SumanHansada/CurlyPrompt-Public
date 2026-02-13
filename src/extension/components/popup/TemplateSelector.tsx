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
  const popupRoot = typeof document !== "undefined" ? document.getElementById("root") : null;

  return (
    <div className="px-4 py-3">
      <label className="text-primary mb-1.5 block text-[10px] font-semibold tracking-wider uppercase">
        Active Template
      </label>
      <Select value={selectedId ?? undefined} onValueChange={onSelect}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a template..." />
        </SelectTrigger>
        <SelectContent container={popupRoot}>
          {templates.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              {t.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
