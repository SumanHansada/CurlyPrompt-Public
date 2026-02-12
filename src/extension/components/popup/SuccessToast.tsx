import { CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SuccessToastProps {
  message: string;
  visible: boolean;
  onDismiss: () => void;
}

export function SuccessToast({ message, visible, onDismiss }: SuccessToastProps) {
  return (
    <div
      className={cn(
        "bg-success text-success-foreground fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <CheckCircle2 className="h-4 w-4" />
      {message}
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 cursor-pointer rounded-full p-0.5 transition-colors hover:bg-white/20"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
