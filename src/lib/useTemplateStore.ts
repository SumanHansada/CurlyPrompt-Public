import React from "react";
import { getStorageProvider } from "./storage";
import { sampleTemplates } from "./sampleData";
import type { Template, TemplateVersion } from "./types";

const INIT_KEY = "curlyprompt.initialized";

function hasBeenInitialized(): boolean {
  if (typeof chrome !== "undefined" && chrome?.storage?.local) {
    // In extension context the storage always works; we rely on data check only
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

export function useTemplateStore() {
  const [templates, setTemplates] = React.useState<Template[]>([]);
  const [versions, setVersions] = React.useState<Record<string, TemplateVersion[]>>({});
  const [loading, setLoading] = React.useState(true);
  const provider = React.useMemo(() => getStorageProvider(), []);
  const skipPersist = React.useRef(true);

  // Load on mount
  React.useEffect(() => {
    (async () => {
      const store = await provider.getTemplates();
      if (store.templates.length === 0 && !hasBeenInitialized()) {
        // First-ever launch: seed sample data
        await provider.saveTemplates({ templates: sampleTemplates, versions: {} });
        markInitialized();
        setTemplates(sampleTemplates);
      } else {
        markInitialized();
        setTemplates(store.templates);
        setVersions(store.versions ?? {});
      }
      setLoading(false);
    })();
  }, [provider]);

  // Persist whenever templates or versions change (skip initial load)
  React.useEffect(() => {
    if (skipPersist.current) {
      skipPersist.current = false;
      return;
    }
    if (loading) return;
    provider.saveTemplates({ templates, versions });
  }, [templates, versions, loading, provider]);

  const saveTemplate = React.useCallback((updated: Template, previous: Template | null) => {
    // Create a version snapshot if the content actually changed
    if (previous && (previous.template !== updated.template || previous.name !== updated.name)) {
      const version: TemplateVersion = {
        id: crypto.randomUUID(),
        templateId: previous.id,
        name: previous.name,
        template: previous.template,
        variables: previous.variables,
        savedAt: previous.updatedAt,
      };
      setVersions((prev) => {
        const existing = prev[previous.id] ?? [];
        // Keep last 20 versions per template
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

  return { templates, setTemplates, loading, saveTemplate, getVersions };
}
