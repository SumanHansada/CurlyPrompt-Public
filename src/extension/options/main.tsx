import React from "react";
import ReactDOM from "react-dom/client";
import "../../index.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "../components/dashboard/Sidebar";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { TemplateGrid } from "../components/dashboard/TemplateGrid";
import { ProTipBanner } from "../components/dashboard/ProTipBanner";
import { TemplateEditorView } from "../components/editor/TemplateEditorView";
import { ScrollArea } from "@/components/ui/scroll-area";
import { sampleTemplates } from "@/lib/sampleData";
import type { Template } from "@/lib/types";
import { HelpCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

type View = "dashboard" | "editor";

function App() {
  const [templates, setTemplates] = React.useState<Template[]>(sampleTemplates);
  const [view, setView] = React.useState<View>("dashboard");
  const [editingTemplate, setEditingTemplate] = React.useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeSection, setActiveSection] = React.useState("all");
  const [activeTag, setActiveTag] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");

  // Track collection assignments: templateId -> collectionId[]
  const [collectionMap, setCollectionMap] = React.useState<Record<string, string[]>>({});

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

  const handleEdit = React.useCallback(
    (id: string) => {
      const t = templates.find((tpl) => tpl.id === id) ?? null;
      setEditingTemplate(t);
      setView("editor");
    },
    [templates],
  );

  const handleCreateNew = React.useCallback(() => {
    setEditingTemplate(null);
    setView("editor");
  }, []);

  const handleSave = React.useCallback((updated: Template) => {
    setTemplates((prev) => {
      const idx = prev.findIndex((t) => t.id === updated.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
    setView("dashboard");
    setEditingTemplate(null);
  }, []);

  const handleDelete = React.useCallback((id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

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
              if (view === "editor") setView("dashboard");
            }}
            onTagClick={handleTagClick}
            activeTag={activeTag}
            onDropOnCollection={handleDropOnCollection}
          />

          <div className="flex flex-1 flex-col overflow-hidden">
            {view === "editor" ? (
              <TemplateEditorView
                template={editingTemplate}
                onSave={handleSave}
                onCancel={() => {
                  setView("dashboard");
                  setEditingTemplate(null);
                }}
              />
            ) : (
              <>
                <DashboardHeader
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onCreateNew={handleCreateNew}
                />

                <ScrollArea className="flex-1">
                  <main className="p-6">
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
                  </main>
                </ScrollArea>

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
