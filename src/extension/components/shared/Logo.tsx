import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "h-6 w-6",
  md: "h-8 w-8",
  lg: "h-10 w-10",
} as const;

export function Logo({ size = "md", className }: LogoProps) {
  const logoSrc =
    typeof chrome !== "undefined" && chrome.runtime?.getURL
      ? chrome.runtime.getURL("icons/icon-128.png")
      : "icons/icon-48.png";

  return (
    <img
      src={logoSrc}
      alt="CurlyPrompt"
      className={cn("rounded-lg object-contain", sizeMap[size], className)}
    />
  );
}
