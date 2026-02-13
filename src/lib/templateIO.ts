import type { Template } from "./types";

export function exportTemplatesAsJSON(templates: Template[]): void {
  const data = JSON.stringify({ version: 1, templates }, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `curlyprompt-templates-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importTemplatesFromJSON(file: File): Promise<Template[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        const raw: unknown[] = Array.isArray(parsed) ? parsed : parsed.templates;
        if (!Array.isArray(raw)) {
          reject(new Error("Invalid format: expected a templates array"));
          return;
        }
        const now = new Date().toISOString();
        const templates: Template[] = raw.map((t) => {
          const tpl = t as Record<string, unknown>;
          return {
            ...(tpl as unknown as Template),
            id: crypto.randomUUID(), // New IDs to avoid conflicts
            source: "local" as const,
            createdAt: (tpl.createdAt as string) ?? now,
            updatedAt: now,
          };
        });
        resolve(templates);
      } catch {
        reject(new Error("Invalid JSON file"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}
