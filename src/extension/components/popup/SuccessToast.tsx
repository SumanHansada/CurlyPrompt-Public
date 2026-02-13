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
        "bg-success text-success-foreground absolute bottom-3 left-4 right-4 z-50 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium shadow-lg transition-all duration-300",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
      )}
    >
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-auto cursor-pointer rounded-full p-0.5 transition-colors hover:bg-white/20"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
