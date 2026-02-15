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
import { MarketplaceView } from "../components/dashboard/MarketplaceView";
import { ProTipBanner } from "../components/dashboard/ProTipBanner";
import { TemplateEditorView } from "../components/editor/TemplateEditorView";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTemplateStore } from "@/lib/useTemplateStore";
import { getSettings, type AppSettings } from "@/lib/settings";
import { exportTemplatesAsJSON, importTemplatesFromJSON } from "@/lib/templateIO";
import { useKeyboardShortcuts } from "@/lib/useKeyboardShortcuts";
import type { Template } from "@/lib/types";
import { useTranslation } from "react-i18next";
import { HelpCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsView } from "../components/dashboard/SettingsView";
import { HASH, LIBRARY_VIEW, PATH, VIEW, type LibraryView, type View } from "./constants";

function parseHash(): { view: View; editId: string | null } {
  const hash = typeof window !== "undefined" ? window.location.hash.slice(1) || "/" : "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === PATH.SETTINGS) return { view: VIEW.SETTINGS, editId: null };
  if (parts[0] === PATH.EDIT) return { view: VIEW.EDITOR, editId: parts[1] ?? null };
  return { view: VIEW.DASHBOARD, editId: null };
}

function updateHash(view: View, editId: string | null) {
  if (typeof window === "undefined") return;
  if (view === VIEW.EDITOR) {
    window.location.hash = editId ? `${HASH.EDIT}/${editId}` : HASH.EDIT;
  } else if (view === VIEW.SETTINGS) {
    window.location.hash = HASH.SETTINGS;
  } else {
    window.location.hash = HASH.DASHBOARD;
  }
}

function App() {
  const { t } = useTranslation();
  const { templates, setTemplates, loading, saveTemplate, getVersions } = useTemplateStore();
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
  const [activeSection, setActiveSection] = React.useState("all");
  const [activeTag, setActiveTag] = React.useState<string | null>(null);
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
          },
    );
  }, []);

  React.useEffect(() => {
    getSettings().then((s) => {
      setAppSettings(s);
      applyLocaleFromSettings(s);
    });
  }, []);

  // Track collection assignments: templateId -> collectionId[]
  const [collectionMap, setCollectionMap] = React.useState<Record<string, string[]>>({});

  const [collections, setCollections] = React.useState<Array<{ id: string; label: string }>>([
    { id: "col-professional", label: "Professional" },
    { id: "col-coding", label: "Coding Help" },
    { id: "col-writing", label: "Creative Writing" },
  ]);
  const [templateToDeleteId, setTemplateToDeleteId] = React.useState<string | null>(null);

  const handleCreateCollection = React.useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const slug = trimmed
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    const baseId = slug ? `col-${slug}` : `col-${crypto.randomUUID().slice(0, 8)}`;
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
    setActiveSection((current) => (current === id ? "all" : current));
  }, []);

  // Filter templates based on search and active section
  const filteredTemplates = React.useMemo(() => {
    let result = templates;

    if (activeSection === "favorites") {
      result = result.filter((t) => t.isFavorite);
    } else if (activeSection === "recent") {
      result = [...result].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    } else if (activeSection.startsWith("col-")) {
      result = result.filter((t) => (collectionMap[t.id] ?? []).includes(activeSection));
    }

    if (activeTag) {
      const tagClean = activeTag.replace("#", "");
      result = result.filter((t) =>
        t.tags.some((tag) => tag.toLowerCase() === tagClean.toLowerCase()),
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
          t.template.toLowerCase().includes(q),
      );
    }

    return result;
  }, [templates, activeSection, activeTag, searchQuery, collectionMap]);

  React.useEffect(() => {
    const onHashChange = () => {
      const { view: nextView, editId } = parseHash();
      setView(nextView);
      setEditingTemplate(
        nextView === VIEW.EDITOR && editId
          ? (templates.find((t) => t.id === editId) ?? null)
          : null,
      );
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
      updateHash(VIEW.DASHBOARD, null);
    },
    [saveTemplate, editingTemplate],
  );

  const handleExport = React.useCallback(() => {
    exportTemplatesAsJSON(templates);
  }, [templates]);

  const handleImport = React.useCallback(
    async (file: File) => {
      const imported = await importTemplatesFromJSON(file);
      setTemplates((prev) => [...prev, ...imported]);
    },
    [setTemplates],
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

  const handleTagClick = React.useCallback((tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
  }, []);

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

  // Keyboard shortcuts (dashboard only — editor handles its own)
  useKeyboardShortcuts(
    React.useMemo(
      () =>
        view === VIEW.DASHBOARD
          ? {
              "mod+n": handleCreateNew,
            }
          : {},
      [view, handleCreateNew],
    ),
  );

  if (loading) {
    return (
      <ThemeProvider defaultTheme="dark">
        <div className="bg-background text-foreground flex h-screen items-center justify-center">
          <p className="text-muted-foreground text-sm">{t("common.loading")}</p>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider defaultTheme="dark">
      <TooltipProvider>
        <div className="bg-background text-foreground flex h-screen">
          {/* Sidebar always visible */}
          <Sidebar
            activeSection={activeSection}
            onSectionChange={(id) => {
              setActiveSection(id);
              setActiveTag(null);
              if (view === VIEW.EDITOR || view === VIEW.SETTINGS) {
                setView(VIEW.DASHBOARD);
                setEditingTemplate(null);
                updateHash(VIEW.DASHBOARD, null);
              }
            }}
            onTagClick={handleTagClick}
            activeTag={activeTag}
            onDropOnCollection={handleDropOnCollection}
            collections={collections}
            onCreateCollection={handleCreateCollection}
            onDeleteCollection={handleDeleteCollection}
            onOpenSettings={() => {
              setView(VIEW.SETTINGS);
              updateHash(VIEW.SETTINGS, null);
            }}
            settingsActive={view === VIEW.SETTINGS}
          />

          <div className="flex h-screen min-h-0 flex-1 flex-col overflow-hidden">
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
                  updateHash(VIEW.DASHBOARD, null);
                }}
              />
            ) : view === VIEW.EDITOR ? (
              <TemplateEditorView
                template={editingTemplate}
                versions={editingTemplate ? getVersions(editingTemplate.id) : []}
                onSave={handleSave}
                onCancel={() => {
                  setView(VIEW.DASHBOARD);
                  setEditingTemplate(null);
                  updateHash(VIEW.DASHBOARD, null);
                }}
                globalUserVariables={appSettings?.globalUserVariables}
              />
            ) : (
              <>
                <DashboardHeader
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onCreateNew={handleCreateNew}
                  onExport={handleExport}
                  onImport={handleImport}
                  isMarketplace={activeSection === "marketplace"}
                  searchPlaceholderKey={
                    activeSection === "marketplace"
                      ? "dashboard.marketplaceSearchPlaceholder"
                      : undefined
                  }
                />

                <ScrollArea className="flex-1">
                  <main className="p-6">
                    {activeSection === "marketplace" ? (
                      <MarketplaceView
                        searchQuery={searchQuery}
                        onAddToLibrary={handleAddCommunityTemplate}
                      />
                    ) : (
                      <>
                        <TemplateGrid
                          templates={filteredTemplates}
                          viewMode={viewMode}
                          onViewModeChange={setViewMode}
                          onEdit={handleEdit}
                          onCopy={handleCopy}
                          onDelete={handleDelete}
                          onToggleFavorite={handleToggleFavorite}
                          onCreateNew={handleCreateNew}
                          onDragStart={handleDragStart}
                        />
                        <ProTipBanner />
                      </>
                    )}
                  </main>
                </ScrollArea>

                <Dialog
                  open={!!templateToDeleteId}
                  onOpenChange={(open) => !open && setTemplateToDeleteId(null)}
                >
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>{t("dashboard.deleteTemplate")}</DialogTitle>
                      <DialogDescription>{t("dashboard.deleteTemplateWarning")}</DialogDescription>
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

                {/* FABs */}
                <div className="fixed right-6 bottom-6 flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-full shadow-lg"
                  >
                    <HelpCircle className="h-5 w-5" />
                  </Button>
                  <Button
                    size="icon"
                    className="h-10 w-10 rounded-full shadow-lg"
                    onClick={handleCreateNew}
                  >
                    <Zap className="h-5 w-5" />
                  </Button>
                </div>
              </>
            )}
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
