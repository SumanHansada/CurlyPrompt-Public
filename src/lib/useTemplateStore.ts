import React from "react";
import { getStorageProvider } from "./storage";
import { sampleTemplates, sampleTags } from "./sampleData";
import type { TagRecord, Template, TemplateVersion } from "./types";

const INIT_KEY = "curlyprompt.initialized";

function hasBeenInitialized(): boolean {
  if (typeof chrome !== "undefined" && chrome?.storage?.local) {
    return false;
  }
  try {
    return window.localStorage.getItem(INIT_KEY) === "1";
  } catch {
    return false;
  }
}

function markInitialized(): void {
  try {
    window.localStorage.setItem(INIT_KEY, "1");
  } catch {
    /* empty */
  }
}

/**
 * Migrate legacy templates that use `tags: string[]` to `tagIds: string[]`.
 * Returns the migrated templates and any new TagRecords created.
 */
function migrateTagsToTagIds(
  templates: Template[],
  existingTags: TagRecord[],
): { templates: Template[]; tags: TagRecord[] } {
  const tagsByName = new Map(existingTags.map((t) => [t.name.toLowerCase(), t]));
  const newTags: TagRecord[] = [];
  const now = new Date().toISOString();

  const migrated = templates.map((tpl) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = tpl as any;
    const legacyTags: string[] | undefined = raw.tags;

    if (
      Array.isArray(legacyTags) &&
      legacyTags.length > 0 &&
      (!raw.tagIds || raw.tagIds.length === 0)
    ) {
      const ids = legacyTags.map((name: string) => {
        const key = name.toLowerCase().trim();
        let record = tagsByName.get(key);
        if (!record) {
          record = { id: crypto.randomUUID(), name: key, createdAt: now };
          tagsByName.set(key, record);
          newTags.push(record);
        }
        return record.id;
      });
      const { tags: _removed, ...rest } = raw;
      return { ...rest, tagIds: ids } as Template;
    }

    if (!raw.tagIds) {
      return { ...tpl, tagIds: [] };
    }
    return tpl;
  });

  return { templates: migrated, tags: [...existingTags, ...newTags] };
}

export function useTemplateStore() {
  const [templates, setTemplates] = React.useState<Template[]>([]);
  const [tags, setTags] = React.useState<TagRecord[]>([]);
  const [versions, setVersions] = React.useState<Record<string, TemplateVersion[]>>({});
  const [loading, setLoading] = React.useState(true);
  const provider = React.useMemo(() => getStorageProvider(), []);
  const skipPersist = React.useRef(true);
  const externalUpdate = React.useRef(false);

  // Sync when storage changes externally (e.g. FAB save, other tab)
  React.useEffect(() => {
    if (typeof chrome?.storage?.onChanged?.addListener !== "function") return;
    const STORAGE_KEY = "curlyprompt.templates";
    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string,
    ) => {
      if (areaName !== "local" || !changes[STORAGE_KEY]) return;
      const next = changes[STORAGE_KEY].newValue;
      if (!next) return;
      externalUpdate.current = true;
      setTemplates(next.templates ?? []);
      setTags(next.tags ?? []);
      setVersions(next.versions ?? {});
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  // Load on mount
  React.useEffect(() => {
    (async () => {
      const store = await provider.getTemplates();
      if (store.templates.length === 0 && !hasBeenInitialized()) {
        await provider.saveTemplates({
          templates: sampleTemplates,
          tags: sampleTags,
          versions: {},
        });
        markInitialized();
        setTemplates(sampleTemplates);
        setTags(sampleTags);
      } else {
        markInitialized();
        const existingTags = store.tags ?? [];
        const { templates: migrated, tags: mergedTags } = migrateTagsToTagIds(
          store.templates,
          existingTags,
        );
        setTemplates(migrated);
        setTags(mergedTags);
        setVersions(store.versions ?? {});

        if (migrated !== store.templates || mergedTags.length !== existingTags.length) {
          await provider.saveTemplates({
            templates: migrated,
            tags: mergedTags,
            versions: store.versions ?? {},
          });
        }
      }
      setLoading(false);
    })();
  }, [provider]);

  // Persist whenever templates, tags, or versions change (skip initial load and external updates)
  React.useEffect(() => {
    if (skipPersist.current) {
      skipPersist.current = false;
      return;
    }
    if (externalUpdate.current) {
      externalUpdate.current = false;
      return;
    }
    if (loading) return;
    provider.saveTemplates({ templates, tags, versions });
  }, [templates, tags, versions, loading, provider]);

  const saveTemplate = React.useCallback((updated: Template, previous: Template | null) => {
    if (previous && (previous.template !== updated.template || previous.name !== updated.name)) {
      const version: TemplateVersion = {
        id: crypto.randomUUID(),
        templateId: previous.id,
        name: previous.name,
        template: previous.template,
        variables: previous.variables,
        tagIds: previous.tagIds ?? [],
        savedAt: previous.updatedAt,
      };
      setVersions((prev) => {
        const existing = prev[previous.id] ?? [];
        return { ...prev, [previous.id]: [...existing, version].slice(-20) };
      });
    }

    setTemplates((prev) => {
      const idx = prev.findIndex((t) => t.id === updated.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
  }, []);

  const getVersions = React.useCallback(
    (templateId: string): TemplateVersion[] => {
      return versions[templateId] ?? [];
    },
    [versions],
  );

  // --- Tag CRUD ---

  const createTag = React.useCallback((name: string): TagRecord => {
    const normalized = name.toLowerCase().trim();
    const record: TagRecord = {
      id: crypto.randomUUID(),
      name: normalized,
      createdAt: new Date().toISOString(),
    };
    setTags((prev) => [...prev, record]);
    return record;
  }, []);

  const deleteTag = React.useCallback((tagId: string) => {
    setTags((prev) => prev.filter((t) => t.id !== tagId));
    setTemplates((prev) =>
      prev.map((tpl) =>
        tpl.tagIds.includes(tagId)
          ? { ...tpl, tagIds: tpl.tagIds.filter((id) => id !== tagId) }
          : tpl,
      ),
    );
  }, []);

  const findTagByName = React.useCallback(
    (name: string): TagRecord | undefined => {
      const normalized = name.toLowerCase().trim();
      return tags.find((t) => t.name === normalized);
    },
    [tags],
  );

  return {
    templates,
    setTemplates,
    tags,
    setTags,
    loading,
    saveTemplate,
    getVersions,
    createTag,
    deleteTag,
    findTagByName,
  };
}
