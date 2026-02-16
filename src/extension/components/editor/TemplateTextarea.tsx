import React from "react";
import { cn } from "@/lib/utils";
import { validateConditionalSyntax } from "@/lib/conditionals";

const CURLY_REGEX = /\{\{[^}]*\}\}/g;

const CONDITIONAL_IF = /^\s*#if\s+(\S+)\s*$/;
const CONDITIONAL_ELSE_IF = /^\s*else\s+if\s+(\S+)\s*$/;
const CONDITIONAL_ELSE = /^\s*else\s*$/;
const CONDITIONAL_IF_END = /^\s*\/if\s*$/;

type Segment =
  | string
  | { type: "variable"; text: string }
  | { type: "conditional"; keyword: string; variable?: string; text: string }
  | { type: "error"; text: string; message: string };

function parseCurlyInner(raw: string): string {
  return raw.replace(/^\{\{/, "").replace(/\}\}$/, "").trim();
}

function classifyCurlyBlock(full: string): Segment | null {
  const inner = parseCurlyInner(full);

  const mIf = inner.match(CONDITIONAL_IF);
  if (mIf)
    return {
      type: "conditional",
      keyword: "#if ",
      variable: mIf[1],
      text: full,
    };

  const mElseIf = inner.match(CONDITIONAL_ELSE_IF);
  if (mElseIf)
    return {
      type: "conditional",
      keyword: "else if ",
      variable: mElseIf[1],
      text: full,
    };

  if (CONDITIONAL_ELSE.test(inner)) return { type: "conditional", keyword: "else", text: full };

  if (CONDITIONAL_IF_END.test(inner)) return { type: "conditional", keyword: "/if", text: full };

  if (inner.length > 0) return { type: "variable", text: full };

  return null;
}

function buildSegments(text: string): Segment[] {
  const { errors } = validateConditionalSyntax(text);
  const parts: Segment[] = [];
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(CURLY_REGEX.source, "g");

  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIndex) parts.push(text.slice(lastIndex, m.index));

    const blockStart = m.index;
    const blockEnd = m.index + m[0].length;
    const overlapsError = (e: { start: number; end: number }) =>
      blockStart < e.end && blockEnd > e.start;
    const inError = errors.some(overlapsError);

    const segment = classifyCurlyBlock(m[0]);
    if (inError && segment && typeof segment === "object") {
      const err = errors.find(overlapsError);
      parts.push({
        type: "error",
        text: m[0],
        message: err?.message ?? "Invalid syntax",
      });
    } else if (segment) {
      parts.push(segment);
    } else {
      parts.push({ type: "variable", text: m[0] });
    }

    lastIndex = blockEnd;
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

  React.useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      (el as HTMLTextAreaElement & { insertVariable?: (name: string) => void }).insertVariable =
        handleInsertVariable;
    }
  }, [handleInsertVariable]);

  const segments = React.useMemo(() => buildSegments(value), [value]);
  const baseInputClass =
    "h-full w-full resize-none p-4 font-mono text-sm leading-relaxed focus:outline-none";

  function renderSegment(part: Segment, i: number) {
    if (typeof part === "string") {
      return <React.Fragment key={i}>{part}</React.Fragment>;
    }

    if (part.type === "error") {
      return (
        <span
          key={i}
          className="bg-destructive/15 text-destructive rounded font-mono underline underline-offset-1"
          title={part.message}
        >
          {part.text}
        </span>
      );
    }

    if (part.type === "variable") {
      return (
        <span key={i} className="bg-variable/15 text-variable rounded font-mono">
          {part.text}
        </span>
      );
    }

    if (part.type === "conditional") {
      return (
        <span key={i} className="rounded font-mono">
          {"{{"}
          <span className="text-primary">{part.keyword}</span>
          {part.variable != null ? (
            <span className="bg-variable/15 text-variable">{part.variable}</span>
          ) : null}
          {"}}"}
        </span>
      );
    }

    return null;
  }

  return (
    <div className={cn("relative flex-1 overflow-hidden", className)}>
      <div
        ref={highlightRef}
        className={cn(
          "scrollbar-theme pointer-events-none absolute inset-0 overflow-auto wrap-break-word whitespace-pre-wrap",
          baseInputClass,
          "text-foreground",
        )}
        aria-hidden
      >
        {segments.map((part, i) => renderSegment(part, i))}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        className={cn(
          "placeholder:text-muted-foreground scrollbar-theme caret-foreground selection:bg-primary/30 relative z-10 bg-transparent text-transparent",
          baseInputClass,
        )}
        placeholder="Start writing your template here. Use {{variable_name}} or {{#if var}}...{{else}}...{{/if}} for conditionals..."
        spellCheck={false}
      />
    </div>
  );
}
