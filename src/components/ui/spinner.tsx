import { cn } from "@/lib/utils";

interface SpinnerProps {
  size?: "sm" | "default" | "lg";
  className?: string;
}

const sizeConfig = {
  sm: { outer: "h-5 w-5", inset: "inset-[2px]" },
  default: { outer: "h-8 w-8", inset: "inset-[3px]" },
  lg: { outer: "h-12 w-12", inset: "inset-[4px]" },
} as const;

export function Spinner({ size = "default", className }: SpinnerProps) {
  const config = sizeConfig[size];

  return (
    <div
      className={cn("flex flex-col items-center gap-3", className)}
      role="status"
      aria-label="Loading"
    >
      <div className={cn("relative", config.outer)}>
        {/* Gradient ring */}
        <div
          className="absolute inset-0 animate-spin rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0%, #89F8FF 25%, #73D1E0 45%, #5693AA 65%, #1D1A3E 100%)",
          }}
        />
        <div className={cn("bg-background absolute rounded-full", config.inset)} />
      </div>
    </div>
  );
}
