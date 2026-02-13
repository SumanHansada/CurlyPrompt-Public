import React from "react";

type ShortcutKey = "mod+s" | "mod+n" | "mod+k" | "escape";

export function useKeyboardShortcuts(shortcuts: Partial<Record<ShortcutKey, () => void>>) {
  const ref = React.useRef(shortcuts);
  ref.current = shortcuts;

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key === "s") {
        e.preventDefault();
        ref.current["mod+s"]?.();
      } else if (mod && e.key === "n") {
        e.preventDefault();
        ref.current["mod+n"]?.();
      } else if (mod && e.key === "k") {
        e.preventDefault();
        ref.current["mod+k"]?.();
      } else if (e.key === "Escape") {
        ref.current["escape"]?.();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
}
