import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SuccessToastProps {
  message: string;
  visible: boolean;
  onDismiss: () => void;
  variant?: "success" | "error";
}

export function SuccessToast({
  message,
  visible,
  onDismiss,
  variant = "success",
}: SuccessToastProps) {
  const Icon = variant === "error" ? AlertCircle : CheckCircle2;

  return (
    <div
      className={cn(
        "absolute right-4 bottom-3 left-4 z-50 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium shadow-lg transition-all duration-300",
        variant === "error"
          ? "bg-destructive text-destructive-foreground"
          : "bg-success text-success-foreground",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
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
