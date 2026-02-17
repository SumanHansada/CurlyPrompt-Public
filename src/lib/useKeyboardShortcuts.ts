import React from "react";

type ShortcutKey = "mod+s" | "mod+e" | "mod+k" | "escape";

export function useKeyboardShortcuts(shortcuts: Partial<Record<ShortcutKey, () => void>>) {
  const ref = React.useRef(shortcuts);
  ref.current = shortcuts;

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      let fn: (() => void) | undefined;

      if (mod && e.key === "s") {
        fn = ref.current["mod+s"];
      } else if (mod && e.key === "e") {
        fn = ref.current["mod+e"];
      } else if (mod && e.key === "k") {
        fn = ref.current["mod+k"];
      } else if (e.key === "Escape") {
        fn = ref.current["escape"];
      }

      if (fn) {
        e.preventDefault();
        fn();
      }
    };

    window.addEventListener("keydown", handler, { capture: true });
    return () => window.removeEventListener("keydown", handler, { capture: true });
  }, []);
}
