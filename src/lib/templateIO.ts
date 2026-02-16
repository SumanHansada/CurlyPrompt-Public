import type { TagRecord, Template } from "./types";
import type { GlobalUserVariables } from "./settings";

function downloadJSON(data: string, filename: string): void {
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Export a single template as JSON (version 1). Uses only tags referenced by the template. */
export function exportTemplateAsJSON(
  template: Template,
  tags: TagRecord[],
  globalUserVariables?: GlobalUserVariables,
): void {
  const referencedTags = tags.filter((t) => template.tagIds.includes(t.id));
  const payload: Record<string, unknown> = {
    version: 1,
    tags: referencedTags,
    templates: [template],
  };
  if (globalUserVariables && Object.keys(globalUserVariables).length > 0) {
    payload.globalUserVariables = globalUserVariables;
  }
  const safeName = (template.name || "template")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 40);
  downloadJSON(JSON.stringify(payload, null, 2), `curlyprompt-template-${safeName}.json`);
}

/** Export templates, tags, and optionally global user variables as a self-contained JSON file (version 1). */
export function exportTemplatesAsJSON(
  templates: Template[],
  tags: TagRecord[],
  globalUserVariables?: GlobalUserVariables,
): void {
  const payload: Record<string, unknown> = { version: 1, tags, templates };
  if (globalUserVariables && Object.keys(globalUserVariables).length > 0) {
    payload.globalUserVariables = globalUserVariables;
  }
  downloadJSON(
    JSON.stringify(payload, null, 2),
    `curlyprompt-templates-${new Date().toISOString().slice(0, 10)}.json`,
  );
}

export interface ImportResult {
  templates: Template[];
  tags: TagRecord[];
  /** Global user variables from the file (if present). Caller should merge with existing settings. */
  globalUserVariables?: GlobalUserVariables;
}

/**
 * Import templates from a JSON file (version 1). Expects tags as TagRecord[],
 * templates with tagIds, and optional globalUserVariables. Merges imported tags
 * with existing so import never fails due to missing tags.
 */
export function importTemplatesFromJSON(
  file: File,
  existingTags: TagRecord[],
): Promise<ImportResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);

        const rawTemplates: unknown[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed.templates)
            ? parsed.templates
            : [];

        if (rawTemplates.length === 0) {
          reject(new Error("Invalid format: expected a templates array"));
          return;
        }

        const now = new Date().toISOString();
        const importedTags: TagRecord[] = Array.isArray(parsed.tags) ? parsed.tags : [];
        const { tagIdMap, newTags } = mergeImportedTags(importedTags, existingTags);

        const templates: Template[] = rawTemplates.map((t) => {
          const tpl = t as Record<string, unknown>;
          const oldTagIds = (tpl.tagIds as string[]) ?? [];
          return {
            ...(tpl as unknown as Template),
            id: crypto.randomUUID(),
            source: "local" as const,
            tagIds: oldTagIds.map((id) => tagIdMap.get(id) ?? id),
            createdAt: (tpl.createdAt as string) ?? now,
            updatedAt: now,
          };
        });

        const importedGlobals =
          parsed.globalUserVariables && typeof parsed.globalUserVariables === "object"
            ? (parsed.globalUserVariables as GlobalUserVariables)
            : undefined;

        resolve({ templates, tags: newTags, globalUserVariables: importedGlobals });
      } catch {
        reject(new Error("Invalid JSON file"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

/**
 * Merge imported TagRecords with existing ones.
 * Match by ID first, then by name. New tags are created for unmatched entries.
 * Returns a mapping from imported tag IDs to resolved IDs, plus any new TagRecords.
 */
function mergeImportedTags(
  importedTags: TagRecord[],
  existingTags: TagRecord[],
): { tagIdMap: Map<string, string>; newTags: TagRecord[] } {
  const existingById = new Map(existingTags.map((t) => [t.id, t]));
  const existingByName = new Map(existingTags.map((t) => [t.name, t]));
  const tagIdMap = new Map<string, string>();
  const newTags: TagRecord[] = [];

  for (const imported of importedTags) {
    if (existingById.has(imported.id)) {
      tagIdMap.set(imported.id, imported.id);
      continue;
    }

    const byName = existingByName.get(imported.name);
    if (byName) {
      tagIdMap.set(imported.id, byName.id);
      continue;
    }

    tagIdMap.set(imported.id, imported.id);
    newTags.push(imported);
  }

  return { tagIdMap, newTags };
}
