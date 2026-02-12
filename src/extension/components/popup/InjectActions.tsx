import React from "react";
import { Zap, Sparkles, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InjectActionsProps {
  prompt: string;
  onInjectChatGPT?: () => void;
  onInjectClaude?: () => void;
}

export function InjectActions({ prompt, onInjectChatGPT, onInjectClaude }: InjectActionsProps) {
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

  return (
    <div className="flex items-center gap-2 border-t px-4 py-3">
      <Button
        onClick={onInjectChatGPT}
        disabled={disabled}
        className="bg-primary hover:bg-primary/90 flex-1 gap-2"
      >
        <Zap className="h-4 w-4" />
        Inject into ChatGPT
      </Button>
      <Button
        variant="outline"
        onClick={onInjectClaude}
        disabled={disabled}
        className="flex-1 gap-2"
      >
        <Sparkles className="h-4 w-4" />
        Inject into Claude
      </Button>
      <Button
        variant="outline"
        size="icon"
        onClick={handleCopy}
        disabled={disabled}
        className={cn(copied && "text-success border-success")}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </Button>
    </div>
  );
}
