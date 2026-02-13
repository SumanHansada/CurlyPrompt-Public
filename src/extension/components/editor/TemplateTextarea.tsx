import React from "react";
import { cn } from "@/lib/utils";

const VARIABLE_REGEX = /\{\{[^}]+\}\}/g;

function highlightSegments(text: string) {
  const parts: Array<string | { type: "variable"; text: string }> = [];
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(VARIABLE_REGEX.source, "g");
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIndex) parts.push(text.slice(lastIndex, m.index));
    parts.push({ type: "variable", text: m[0] });
    lastIndex = m.index + m[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

interface TemplateTextareaProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function TemplateTextarea({ value, onChange, className }: TemplateTextareaProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const highlightRef = React.useRef<HTMLDivElement>(null);

  const syncScroll = React.useCallback(() => {
    const ta = textareaRef.current;
    const hl = highlightRef.current;
    if (ta && hl) {
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
    }
  }, []);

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

  const segments = React.useMemo(() => highlightSegments(value), [value]);
  const baseInputClass =
    "h-full w-full resize-none p-4 font-mono text-sm leading-relaxed focus:outline-none";

  return (
    <div className={cn("relative flex-1 overflow-hidden", className)}>
      <div
        ref={highlightRef}
        className={cn(
          "pointer-events-none absolute inset-0 overflow-auto wrap-break-word whitespace-pre-wrap",
          baseInputClass,
          "text-foreground",
        )}
        aria-hidden
      >
        {segments.map((part, i) =>
          typeof part === "object" ? (
            <span key={i} className="bg-variable/15 text-variable rounded font-mono">
              {part.text}
            </span>
          ) : (
            <React.Fragment key={i}>{part}</React.Fragment>
          ),
        )}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        className={cn(
          "placeholder:text-muted-foreground caret-foreground selection:bg-primary/30 relative z-10 bg-transparent text-transparent",
          baseInputClass,
        )}
        placeholder="Start writing your template here. Use {{variable_name}} to create dynamic placeholders..."
        spellCheck={false}
      />
    </div>
  );
}
