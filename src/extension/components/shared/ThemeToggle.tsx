import { useTranslation } from "react-i18next";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { THEME } from "@/lib/constants";

const THEME_CYCLE: Array<(typeof THEME)[keyof typeof THEME]> = [
  THEME.LIGHT,
  THEME.DARK,
  THEME.SYSTEM,
];

function getNextTheme(current: (typeof THEME)[keyof typeof THEME]) {
  const i = THEME_CYCLE.indexOf(current);
  return THEME_CYCLE[(i + 1) % THEME_CYCLE.length];
}

interface ThemeToggleProps {
  size?: "default" | "sm";
}

export function ThemeToggle({ size = "default" }: ThemeToggleProps) {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  const nextTheme = getNextTheme(theme);

  return (
    <Button
      variant="ghost"
      size={size === "sm" ? "icon-sm" : "icon"}
      onClick={() => setTheme(getNextTheme(theme))}
      aria-label={t("theme.toggle")}
      title={t(`settings.${nextTheme}`)}
    >
      {theme === THEME.LIGHT && <Sun className="h-4 w-4" />}
      {theme === THEME.DARK && <Moon className="h-4 w-4" />}
      {theme === THEME.SYSTEM && <Monitor className="h-4 w-4" />}
    </Button>
  );
}
