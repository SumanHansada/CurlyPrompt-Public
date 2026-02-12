import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ size = "md", className }: LogoProps) {
  const sizes = {
    sm: "h-6 w-6 text-sm",
    md: "h-8 w-8 text-base",
    lg: "h-10 w-10 text-lg",
  };

  return (
    <div
      className={cn(
        "bg-primary text-primary-foreground flex items-center justify-center rounded-lg",
        sizes[size],
        className,
      )}
    >
      {"{ }"}
    </div>
  );
}
