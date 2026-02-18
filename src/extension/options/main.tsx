import React from "react";
import ReactDOM from "react-dom/client";
import "../../index.css";
import "../../i18n";
import { applyLocaleFromSettings } from "../../i18n";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "../components/dashboard/Sidebar";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { TemplateGrid } from "../components/dashboard/TemplateGrid";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";

const SettingsView = React.lazy(() =>
  import("../components/dashboard/SettingsView").then((m) => ({ default: m.SettingsView })),
);
const TemplateEditorView = React.lazy(() =>
  import("../components/editor/TemplateEditorView").then((m) => ({
    default: m.TemplateEditorView,
  })),
);
const MarketplaceView = React.lazy(() =>
  import("../components/dashboard/MarketplaceView").then((m) => ({
    default: m.MarketplaceView,
  })),
);
const HelpDocsView = React.lazy(() =>
  import("../components/dashboard/HelpDocsView").then((m) => ({ default: m.HelpDocsView })),
);
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTemplateStore } from "@/lib/useTemplateStore";
import { EDITOR_LAYOUT, THEME } from "@/lib/constants";
import { getSettings, saveSettings, SETTINGS_KEY, type AppSettings } from "@/lib/settings";
import { useKeyboardShortcuts } from "@/lib/useKeyboardShortcuts";
import { useAuth } from "@/lib/auth/useAuth";
import { useDashboardTour } from "@/hooks/use-dashboard-tour";
import type { Template } from "@/lib/types";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  COLLECTION_ID_PREFIX,
  DASHBOARD_HASH,
  HASH,
  LIBRARY_VIEW,
  PATH,
  SECTION,
  VIEW,
  type LibraryView,
  type View,
} from "./constants";

interface ParsedHash {
  view: View;
  editId: string | null;
  section: string;
  tagId: string | null;
}

function parseHash(): ParsedHash {
  const hash = typeof window !== "undefined" ? window.location.hash.slice(1) || "/" : "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === PATH.SETTINGS) {
    return { view: VIEW.SETTINGS, editId: null, section: SECTION.ALL, tagId: null };
  }
  if (parts[0] === PATH.EDIT) {
    return { view: VIEW.EDITOR, editId: parts[1] ?? null, section: SECTION.ALL, tagId: null };
  }
  if (parts[0] === PATH.MARKETPLACE) {
    return { view: VIEW.DASHBOARD, editId: null, section: SECTION.MARKETPLACE, tagId: null };
  }
  if (parts[0] === PATH.FAVORITES) {
    return { view: VIEW.DASHBOARD, editId: null, section: SECTION.FAVORITES, tagId: null };
  }
  if (parts[0] === PATH.RECENT) {
    return { view: VIEW.DASHBOARD, editId: null, section: SECTION.RECENT, tagId: null };
  }
  if (parts[0] === PATH.DOCS) {
    return { view: VIEW.DASHBOARD, editId: null, section: SECTION.DOCS, tagId: null };
  }
  if (parts[0] === PATH.COLLECTION && parts[1]) {
    return {
      view: VIEW.DASHBOARD,
      editId: null,
      section: decodeURIComponent(parts[1]),
      tagId: null,
    };
  }
  if (parts[0] === PATH.TAG && parts[1]) {
    return {
      view: VIEW.DASHBOARD,
      editId: null,
      section: SECTION.ALL,
      tagId: decodeURIComponent(parts[1]),
    };
  }
  return { view: VIEW.DASHBOARD, editId: null, section: SECTION.ALL, tagId: null };
}

function updateHash(view: View, editId: string | null, section?: string, tagId?: string | null) {
  if (typeof window === "undefined") return;
  if (view === VIEW.EDITOR) {
    window.location.hash = editId ? `${HASH.EDIT}/${editId}` : HASH.EDIT;
  } else if (view === VIEW.SETTINGS) {
    window.location.hash = HASH.SETTINGS;
  } else if (section === SECTION.MARKETPLACE) {
    window.location.hash = DASHBOARD_HASH.MARKETPLACE;
  } else if (section === SECTION.FAVORITES) {
    window.location.hash = DASHBOARD_HASH.FAVORITES;
  } else if (section === SECTION.RECENT) {
    window.location.hash = DASHBOARD_HASH.RECENT;
  } else if (section === SECTION.DOCS) {
    window.location.hash = DASHBOARD_HASH.DOCS;
  } else if (section?.startsWith(COLLECTION_ID_PREFIX)) {
    window.location.hash = DASHBOARD_HASH.collection(section);
  } else if (tagId) {
    window.location.hash = DASHBOARD_HASH.tag(tagId);
  } else {
    window.location.hash = DASHBOARD_HASH.ALL;
  }
}

function App() {
  const { t } = useTranslation();
  const { user: authUser, loading: authLoading, signIn, signOut } = useAuth();
  const {
    templates,
    setTemplates,
    tags,
    setTags,
    loading,
    saveTemplate,
    getVersions,
    createTag,
    deleteTag,
  } = useTemplateStore();
  const [view, setView] = React.useState<View>(() => parseHash().view);
  const [editingTemplate, setEditingTemplate] = React.useState<Template | null>(null);

  // Resolve editing template from hash once templates are loaded
  React.useEffect(() => {
    if (loading) return;
    const { editId, view: hashView } = parseHash();
    if (hashView === VIEW.EDITOR && editId) {
      setEditingTemplate(templates.find((t) => t.id === editId) ?? null);
    }
  }, [loading, templates]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeSection, setActiveSection] = React.useState(() => parseHash().section);
  const [activeTag, setActiveTag] = React.useState<string | null>(() => parseHash().tagId);
  const [appSettings, setAppSettings] = React.useState<AppSettings | null>(null);
  const viewMode = appSettings?.libraryView ?? LIBRARY_VIEW.GRID;
  const setViewMode = React.useCallback((mode: LibraryView) => {
    setAppSettings((prev) =>
      prev
        ? { ...prev, libraryView: mode }
        : {
            libraryView: mode,
            browserLocalStorageEnabled: true,
            anonymousAnalytics: false,
            googleDriveConnected: false,
            userLocale: undefined,
            globalUserVariables: {},
            theme: THEME.DARK,
            editorLayout: EDITOR_LAYOUT.VERTICAL,
            hasCompletedOnboarding: false,
          },
    );
  }, []);

  React.useEffect(() => {
    getSettings().then((s) => {
      setAppSettings(s);
      applyLocaleFromSettings(s);
    });
  }, []);

  // Sync theme and locale when settings change elsewhere (e.g. popup)
  React.useEffect(() => {
    if (typeof chrome?.storage?.onChanged?.addListener !== "function") return;
    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string,
    ) => {
      if (areaName !== "local" || !changes[SETTINGS_KEY]) return;
      getSettings().then((s) => {
        setAppSettings(s);
        applyLocaleFromSettings(s);
      });
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const { startTour } = useDashboardTour({ settings: appSettings });

  // Build a tag-name lookup from registry for filtering/search
  const tagNameById = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const tag of tags) {
      map.set(tag.id, tag.name);
    }
    return map;
  }, [tags]);

  // Track collection assignments: templateId -> collectionId[]
  const [collectionMap, setCollectionMap] = React.useState<Record<string, string[]>>({});

  const [collections, setCollections] = React.useState<Array<{ id: string; label: string }>>([
    { id: `${COLLECTION_ID_PREFIX}professional`, label: "Professional" },
    { id: `${COLLECTION_ID_PREFIX}coding`, label: "Coding Help" },
    { id: `${COLLECTION_ID_PREFIX}writing`, label: "Creative Writing" },
  ]);
  const [templateToDeleteId, setTemplateToDeleteId] = React.useState<string | null>(null);

  const handleCreateCollection = React.useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const slug = trimmed
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    const baseId = slug
      ? `${COLLECTION_ID_PREFIX}${slug}`
      : `${COLLECTION_ID_PREFIX}${crypto.randomUUID().slice(0, 8)}`;
    setCollections((prev) => {
      const ids = new Set(prev.map((c) => c.id));
      let id = baseId;
      let n = 1;
      while (ids.has(id)) id = `${baseId}-${++n}`;
      return [...prev, { id, label: trimmed }];
    });
  }, []);

  const handleDeleteCollection = React.useCallback((id: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== id));
    setCollectionMap((prev) => {
      const next = { ...prev };
      for (const tid of Object.keys(next)) {
        next[tid] = (next[tid] ?? []).filter((cid) => cid !== id);
      }
      return next;
    });
    setActiveSection((current) => (current === id ? SECTION.ALL : current));
  }, []);

  /** Resolve a template's tagIds to tag names for filtering. */
  const getTagNames = React.useCallback(
    (tagIds: string[]): string[] => tagIds.map((id) => tagNameById.get(id) ?? "").filter(Boolean),
    [tagNameById],
  );

  // Filter templates based on search and active section
  const filteredTemplates = React.useMemo(() => {
    let result = templates;

    if (activeSection === SECTION.FAVORITES) {
      result = result.filter((t) => t.isFavorite);
    } else if (activeSection === SECTION.RECENT) {
      result = [...result].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    } else if (activeSection.startsWith(COLLECTION_ID_PREFIX)) {
      result = result.filter((t) => (collectionMap[t.id] ?? []).includes(activeSection));
    }

    if (activeTag) {
      result = result.filter((t) => getTagNames(t.tagIds).some((name) => name === activeTag));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          getTagNames(t.tagIds).some((name) => name.includes(q)) ||
          t.template.toLowerCase().includes(q),
      );
    }

    return result;
  }, [templates, activeSection, activeTag, searchQuery, collectionMap, getTagNames]);

  React.useEffect(() => {
    const onHashChange = () => {
      const { view: nextView, editId, section, tagId } = parseHash();
      setView(nextView);
      setEditingTemplate(
        nextView === VIEW.EDITOR && editId
          ? (templates.find((t) => t.id === editId) ?? null)
          : null,
      );
      setActiveSection(section);
      setActiveTag(tagId ?? null);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [templates]);

  const handleEdit = React.useCallback(
    (id: string) => {
      const t = templates.find((tpl) => tpl.id === id) ?? null;
      setEditingTemplate(t);
      setView(VIEW.EDITOR);
      updateHash(VIEW.EDITOR, id);
    },
    [templates],
  );

  const handleCreateNew = React.useCallback(() => {
    setEditingTemplate(null);
    setView(VIEW.EDITOR);
    updateHash(VIEW.EDITOR, null);
  }, []);

  const handleSave = React.useCallback(
    (updated: Template) => {
      saveTemplate(updated, editingTemplate);
      setView(VIEW.DASHBOARD);
      setEditingTemplate(null);
      updateHash(VIEW.DASHBOARD, null, SECTION.ALL, null);
    },
    [saveTemplate, editingTemplate],
  );

  const handleExport = React.useCallback(async () => {
    const { exportTemplatesAsJSON } = await import("@/lib/templateIO");
    exportTemplatesAsJSON(templates, tags, appSettings?.globalUserVariables);
  }, [templates, tags, appSettings?.globalUserVariables]);

  const handleDownloadTemplate = React.useCallback(
    async (id: string) => {
      const template = templates.find((t) => t.id === id);
      if (!template) return;
      const { exportTemplateAsJSON } = await import("@/lib/templateIO");
      exportTemplateAsJSON(template, tags, appSettings?.globalUserVariables);
    },
    [templates, tags, appSettings?.globalUserVariables],
  );

  const handleImport = React.useCallback(
    async (file: File) => {
      const { importTemplatesFromJSON } = await import("@/lib/templateIO");
      const result = await importTemplatesFromJSON(file, tags);
      if (result.tags.length > 0) {
        setTags((prev) => [...prev, ...result.tags]);
      }
      setTemplates((prev) => [...prev, ...result.templates]);
      if (result.globalUserVariables && Object.keys(result.globalUserVariables).length > 0) {
        const merged = {
          ...(appSettings?.globalUserVariables ?? {}),
          ...result.globalUserVariables,
        };
        setAppSettings((prev) => (prev ? { ...prev, globalUserVariables: merged } : prev));
        saveSettings({ globalUserVariables: merged }).catch(() => {});
      }
    },
    [tags, setTemplates, setTags, appSettings?.globalUserVariables],
  );

  const handleDelete = React.useCallback((id: string) => {
    setTemplateToDeleteId(id);
  }, []);

  const confirmDeleteTemplate = React.useCallback(() => {
    if (templateToDeleteId) {
      setTemplates((prev) => prev.filter((t) => t.id !== templateToDeleteId));
      setTemplateToDeleteId(null);
    }
  }, [templateToDeleteId, setTemplates]);

  const handleToggleFavorite = React.useCallback((id: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t)),
    );
  }, []);

  const handleCopy = React.useCallback(
    (id: string) => {
      const t = templates.find((tpl) => tpl.id === id);
      if (!t) return;
      const now = new Date().toISOString();
      const copy: Template = {
        ...t,
        id: crypto.randomUUID(),
        name: `${t.name} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      setTemplates((prev) => [...prev, copy]);
    },
    [templates],
  );

  const handleTagClick = React.useCallback(
    (tag: string) => {
      const isDeselect = activeTag === tag;
      updateHash(VIEW.DASHBOARD, null, activeSection, isDeselect ? null : tag);
    },
    [activeSection, activeTag],
  );

  const handleDeleteTag = React.useCallback(
    (tagId: string) => {
      deleteTag(tagId);
      if (activeTag) {
        const deleted = tags.find((t) => t.id === tagId);
        if (deleted && deleted.name === activeTag) {
          setActiveTag(null);
          updateHash(VIEW.DASHBOARD, null, activeSection, null);
        }
      }
    },
    [deleteTag, activeTag, tags, activeSection],
  );

  const handleAddCommunityTemplate = React.useCallback(
    (template: Template) => {
      setTemplates((prev) => [...prev, template]);
    },
    [setTemplates],
  );

  // Drag & drop: start dragging a template card
  const handleDragStart = React.useCallback((e: React.DragEvent, templateId: string) => {
    e.dataTransfer.setData("text/plain", templateId);
    e.dataTransfer.effectAllowed = "move";
  }, []);

  // Drop template into a collection
  const handleDropOnCollection = React.useCallback((collectionId: string, templateId: string) => {
    setCollectionMap((prev) => {
      const existing = prev[templateId] ?? [];
      if (existing.includes(collectionId)) return prev;
      return { ...prev, [templateId]: [...existing, collectionId] };
    });
  }, []);

  const handleThemeChange = React.useCallback((theme: AppSettings["theme"]) => {
    setAppSettings((prev) => (prev ? { ...prev, theme } : prev));
    saveSettings({ theme }).catch(() => {});
  }, []);

  const handleEditorLayoutChange = React.useCallback(
    (editorLayout: AppSettings["editorLayout"]) => {
      setAppSettings((prev) => (prev ? { ...prev, editorLayout } : prev));
      saveSettings({ editorLayout }).catch(() => {});
    },
    [],
  );

  // Keyboard shortcuts (dashboard only — editor handles its own)
  useKeyboardShortcuts(
    React.useMemo(
      () =>
        view === VIEW.DASHBOARD
          ? {
              "mod+e": handleCreateNew,
            }
          : {},
      [view, handleCreateNew],
    ),
  );

  if (loading) {
    return (
      <ThemeProvider
        defaultTheme={THEME.DARK}
        initialTheme={appSettings?.theme}
        onThemeChange={handleThemeChange}
      >
        <div className="bg-background flex h-screen items-center justify-center">
          <Spinner />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider
      defaultTheme="dark"
      initialTheme={appSettings?.theme}
      onThemeChange={handleThemeChange}
    >
      <TooltipProvider>
        <div className="bg-background text-foreground flex h-screen">
          {/* Sidebar always visible */}
          <Sidebar
            activeSection={activeSection}
            onSectionChange={(id) => {
              if (view === VIEW.EDITOR || view === VIEW.SETTINGS) {
                setView(VIEW.DASHBOARD);
                setEditingTemplate(null);
                updateHash(VIEW.DASHBOARD, null, id, null);
              }
            }}
            onTagClick={handleTagClick}
            activeTag={activeTag}
            tags={tags}
            onDeleteTag={handleDeleteTag}
            onDropOnCollection={handleDropOnCollection}
            collections={collections}
            onCreateCollection={handleCreateCollection}
            onDeleteCollection={handleDeleteCollection}
            onOpenSettings={() => {
              setView(VIEW.SETTINGS);
              updateHash(VIEW.SETTINGS, null);
            }}
            settingsActive={view === VIEW.SETTINGS}
            authUser={authUser}
            authLoading={authLoading}
            onSignIn={signIn}
            onSignOut={signOut}
          />

          <div className="flex h-screen min-h-0 flex-1 flex-col overflow-hidden">
            <React.Suspense
              fallback={
                <div className="flex flex-1 items-center justify-center">
                  <Spinner />
                </div>
              }
            >
              {view === VIEW.SETTINGS ? (
                <SettingsView
                  initialSettings={appSettings}
                  onSettingsChange={(s) => {
                    setAppSettings(s);
                    applyLocaleFromSettings(s);
                  }}
                  onExport={handleExport}
                  onAfterSave={() => {
                    setView(VIEW.DASHBOARD);
                    updateHash(VIEW.DASHBOARD, null, SECTION.ALL, null);
                  }}
                  isSignedIn={!!authUser}
                  onSignIn={signIn}
                />
              ) : view === VIEW.EDITOR ? (
                <TemplateEditorView
                  template={editingTemplate}
                  versions={editingTemplate ? getVersions(editingTemplate.id) : []}
                  onSave={handleSave}
                  onCancel={() => {
                    setView(VIEW.DASHBOARD);
                    setEditingTemplate(null);
                    updateHash(VIEW.DASHBOARD, null, SECTION.ALL, null);
                  }}
                  globalUserVariables={appSettings?.globalUserVariables}
                  globalTags={tags}
                  onCreateTag={createTag}
                  editorLayout={appSettings?.editorLayout ?? EDITOR_LAYOUT.VERTICAL}
                  onEditorLayoutChange={handleEditorLayoutChange}
                />
              ) : activeSection === SECTION.DOCS ? (
                <HelpDocsView />
              ) : (
                <>
                  <DashboardHeader
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onCreateNew={handleCreateNew}
                    onExport={handleExport}
                    onImport={handleImport}
                    isMarketplace={activeSection === SECTION.MARKETPLACE}
                    searchPlaceholderKey={
                      activeSection === SECTION.MARKETPLACE
                        ? "dashboard.marketplaceSearchPlaceholder"
                        : undefined
                    }
                  />

                  <div className="flex min-h-0 flex-1 flex-col">
                    <ScrollArea className="flex-1">
                      <main className="p-6">
                        {activeSection === SECTION.MARKETPLACE ? (
                          <MarketplaceView
                            searchQuery={searchQuery}
                            onAddToLibrary={handleAddCommunityTemplate}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                          />
                        ) : (
                          <TemplateGrid
                            templates={filteredTemplates}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                            activeSection={activeSection}
                            onEdit={handleEdit}
                            onCopy={handleCopy}
                            onDownload={handleDownloadTemplate}
                            onDelete={handleDelete}
                            onToggleFavorite={handleToggleFavorite}
                            onCreateNew={handleCreateNew}
                            onDragStart={handleDragStart}
                            globalTags={tags}
                          />
                        )}
                      </main>
                    </ScrollArea>
                  </div>

                  <Dialog
                    open={!!templateToDeleteId}
                    onOpenChange={(open) => !open && setTemplateToDeleteId(null)}
                  >
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>{t("dashboard.deleteTemplate")}</DialogTitle>
                        <DialogDescription>
                          {t("dashboard.deleteTemplateWarning")}
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setTemplateToDeleteId(null)}>
                          {t("common.cancel")}
                        </Button>
                        <Button variant="destructive" onClick={confirmDeleteTemplate}>
                          {t("common.delete")}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </>
              )}
            </React.Suspense>
          </div>
        </div>
      </TooltipProvider>
    </ThemeProvider>
  );
}

const rootElement = document.getElementById("app-root") ?? document.getElementById("options-root");
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
