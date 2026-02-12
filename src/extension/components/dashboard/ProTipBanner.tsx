import { Lightbulb } from "lucide-react";

export function ProTipBanner() {
  return (
    <div className="bg-card mt-8 flex items-center gap-4 rounded-xl p-5 shadow-sm">
      <div className="bg-primary/15 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        <Lightbulb className="text-primary h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Pro Tip: Use Dynamic Variables</p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          Wrap any word in double curly braces{" "}
          <code className="bg-muted text-variable rounded px-1.5 py-0.5 font-mono">
            {"{{like_this}}"}
          </code>{" "}
          to create a dynamic variable. CurlyPrompt will automatically prompt you for these values
          when you run the template.
        </p>
      </div>
      <button
        type="button"
        className="text-primary hover:text-primary/80 shrink-0 cursor-pointer text-sm font-medium transition-colors"
      >
        Learn more
      </button>
    </div>
  );
}
