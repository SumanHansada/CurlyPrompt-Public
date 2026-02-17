import { useTranslation } from "react-i18next";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import {
  ThemeToggler,
  type ThemeSelection,
  type Resolved,
} from "@/components/animate-ui/primitives/effects/theme-toggler";

const MODES: ThemeSelection[] = ["light", "dark", "system"];

function getNextTheme(current: ThemeSelection): ThemeSelection {
  const i = MODES.indexOf(current);
  return MODES[(i + 1) % MODES.length];
}

function getIcon(effective: ThemeSelection, resolved: Resolved, modes: ThemeSelection[]) {
  const theme = modes.includes("system") ? effective : resolved;
  if (theme === "system") return <Monitor className="h-4 w-4" />;
  if (theme === "dark") return <Moon className="h-4 w-4" />;
  return <Sun className="h-4 w-4" />;
}

interface ThemeToggleProps {
  size?: "default" | "sm";
  direction?: "btt" | "ttb" | "ltr" | "rtl";
}

export function ThemeToggle({ size = "default", direction = "ltr" }: ThemeToggleProps) {
  const { t } = useTranslation();
  const { theme, setTheme, resolvedTheme } = useTheme();

  return (
    <ThemeToggler
      theme={theme}
      resolvedTheme={resolvedTheme}
      setTheme={setTheme}
      direction={direction}
    >
      {({ effective, resolved, toggleTheme }) => {
        const nextTheme = getNextTheme(effective);
        return (
          <Button
            variant="ghost"
            size={size === "sm" ? "icon-sm" : "icon"}
            onClick={() => toggleTheme(nextTheme)}
            aria-label={t("theme.toggle")}
            title={t(`settings.${nextTheme}`)}
          >
            {getIcon(effective, resolved, MODES)}
          </Button>
        );
      }}
    </ThemeToggler>
  );
}
