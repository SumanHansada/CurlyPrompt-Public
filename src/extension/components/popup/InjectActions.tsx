import React from "react";
import { useTranslation } from "react-i18next";
import { Zap, Sparkles, Bot, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type InjectTarget = "chatgpt" | "claude" | "gemini" | null;

interface InjectActionsProps {
  prompt: string;
  injectTarget: InjectTarget;
  onInject: (prompt: string) => void;
}

const INJECT_LABEL_KEYS: Record<NonNullable<InjectTarget>, string> = {
  chatgpt: "popup.injectChatGPT",
  claude: "popup.injectClaude",
  gemini: "popup.injectGemini",
};

const INJECT_ICONS: Record<
  NonNullable<InjectTarget>,
  React.ComponentType<{ className?: string }>
> = {
  chatgpt: Zap,
  claude: Sparkles,
  gemini: Bot,
};

export function InjectActions({ prompt, injectTarget, onInject }: InjectActionsProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for extension context
    }
  };

  const disabled = !prompt.trim();
  const injectDisabled = disabled || !injectTarget;
  const Icon = injectTarget ? INJECT_ICONS[injectTarget] : Zap;

  return (
    <div className="flex items-center gap-2 border-t px-4 py-3">
      <Button
        onClick={() => injectTarget && onInject(prompt)}
        disabled={injectDisabled}
        size="sm"
        className="bg-primary hover:bg-primary/90 flex-1 gap-1.5"
        title={!injectTarget ? t("popup.injectUnsupported") : undefined}
      >
        <Icon className="h-3.5 w-3.5" />
        {injectTarget ? t(INJECT_LABEL_KEYS[injectTarget]) : t("popup.injectUnsupported")}
      </Button>
      <Button
        variant="outline"
        onClick={handleCopy}
        disabled={disabled}
        className={cn("h-9 w-9 shrink-0 p-0", copied && "text-success border-success")}
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </Button>
    </div>
  );
}
