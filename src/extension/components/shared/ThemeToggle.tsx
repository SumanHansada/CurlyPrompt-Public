import { useTranslation } from "react-i18next";
import { ThemeTogglerButton } from "@/components/animate-ui/components/buttons/theme-toggler";

interface ThemeToggleProps {
  size?: "default" | "sm";
  direction?: "btt" | "ttb" | "ltr" | "rtl";
}

export function ThemeToggle({ size = "default", direction = "ltr" }: ThemeToggleProps) {
  const { t } = useTranslation();

  return (
    <ThemeTogglerButton
      size={size === "sm" ? "sm" : "default"}
      direction={direction}
      aria-label={t("theme.toggle")}
    />
  );
}
