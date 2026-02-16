import { useTranslation } from "react-i18next";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { THEME } from "@/lib/constants";

interface ThemeToggleProps {
  size?: "default" | "sm";
}

export function ThemeToggle({ size = "default" }: ThemeToggleProps) {
  const { t } = useTranslation();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size={size === "sm" ? "icon-sm" : "icon"}
      onClick={() => setTheme(resolvedTheme === THEME.DARK ? THEME.LIGHT : THEME.DARK)}
      aria-label={t("theme.toggle")}
    >
      {resolvedTheme === THEME.DARK ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
