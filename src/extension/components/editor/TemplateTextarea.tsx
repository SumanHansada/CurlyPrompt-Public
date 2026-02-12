import React from "react";
import { cn } from "@/lib/utils";

interface TemplateTextareaProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function TemplateTextarea({ value, onChange, className }: TemplateTextareaProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const handleInsertVariable = React.useCallback(
    (variableName: string) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const before = value.slice(0, start);
      const after = value.slice(end);
      const insertion = `{{${variableName}}}`;
      const newValue = before + insertion + after;

      onChange(newValue);

      requestAnimationFrame(() => {
        textarea.focus();
        const cursorPos = start + insertion.length;
        textarea.setSelectionRange(cursorPos, cursorPos);
      });
    },
    [value, onChange],
  );

  // Expose via data attribute for parent access
  React.useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      (el as HTMLTextAreaElement & { insertVariable?: (name: string) => void }).insertVariable =
        handleInsertVariable;
    }
  }, [handleInsertVariable]);

  return (
    <div className={cn("relative flex-1", className)}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="text-foreground placeholder:text-muted-foreground h-full w-full resize-none bg-transparent p-4 font-mono text-sm leading-relaxed focus:outline-none"
        placeholder="Start writing your template here. Use {{variable_name}} to create dynamic placeholders..."
        spellCheck={false}
      />
    </div>
  );
}
