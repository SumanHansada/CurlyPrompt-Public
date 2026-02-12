import { Lightbulb } from "lucide-react";

interface ProTipProps {
  title: string;
  description: string;
}

export function ProTip({ title, description }: ProTipProps) {
  return (
    <div className="bg-muted/30 flex items-start gap-3 border-t px-4 py-3">
      <div className="bg-primary/15 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
        <Lightbulb className="text-primary h-3.5 w-3.5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold">{title}</p>
        <p className="text-muted-foreground text-[11px]">{description}</p>
      </div>
    </div>
  );
}
