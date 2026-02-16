import React from "react";
import { useTranslation } from "react-i18next";
import {
  Briefcase,
  Clock,
  Code2,
  FolderClosed,
  LayoutGrid,
  Library,
  PenLine,
  Plus,
  Settings,
  Star,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { Logo } from "../shared/Logo";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { COLLECTION_ID_PREFIX, DASHBOARD_HASH, SECTION } from "@/extension/options/constants";
import { getExtensionVersion } from "@/extension/version";
import type { TagRecord } from "@/lib/types";

function getLibraryHref(id: string): string {
  if (id === SECTION.ALL) return DASHBOARD_HASH.ALL;
  if (id === SECTION.MARKETPLACE) return DASHBOARD_HASH.MARKETPLACE;
  if (id === SECTION.FAVORITES) return DASHBOARD_HASH.FAVORITES;
  if (id === SECTION.RECENT) return DASHBOARD_HASH.RECENT;
  return DASHBOARD_HASH.ALL;
}

function getSectionOnlyHref(section: string): string {
  if (section === SECTION.MARKETPLACE) return DASHBOARD_HASH.MARKETPLACE;
  if (section === SECTION.FAVORITES) return DASHBOARD_HASH.FAVORITES;
  if (section === SECTION.RECENT) return DASHBOARD_HASH.RECENT;
  if (section.startsWith(COLLECTION_ID_PREFIX)) return DASHBOARD_HASH.collection(section);
  return DASHBOARD_HASH.ALL;
}

interface SidebarItem {
  id: string;
  labelKey: string;
  icon: React.ReactNode;
}

const libraryItems: SidebarItem[] = [
  { id: SECTION.ALL, labelKey: "dashboard.allTemplates", icon: <LayoutGrid className="h-4 w-4" /> },
  {
    id: SECTION.MARKETPLACE,
    labelKey: "dashboard.marketplace",
    icon: <Store className="h-4 w-4" />,
  },
  {
    id: SECTION.FAVORITES,
    labelKey: "dashboard.favorites",
    icon: <Star className="h-4 w-4" />,
  },
  { id: SECTION.RECENT, labelKey: "dashboard.recent", icon: <Clock className="h-4 w-4" /> },
];

const collectionIcons: Record<string, React.ReactNode> = {
  [`${COLLECTION_ID_PREFIX}professional`]: <Briefcase className="h-4 w-4" />,
  [`${COLLECTION_ID_PREFIX}coding`]: <Code2 className="h-4 w-4" />,
  [`${COLLECTION_ID_PREFIX}writing`]: <PenLine className="h-4 w-4" />,
};

interface SidebarProps {
  activeSection: string;
  onSectionChange?: (id: string) => void;
  onTagClick?: (tag: string) => void;
  activeTag?: string | null;
  tags?: TagRecord[];
  onDeleteTag?: (tagId: string) => void;
  onDropOnCollection?: (collectionId: string, templateId: string) => void;
  collections?: Array<{ id: string; label: string }>;
  onCreateCollection?: (label: string) => void;
  onDeleteCollection?: (id: string) => void;
  onOpenSettings?: () => void;
  settingsActive?: boolean;
  className?: string;
}

export function Sidebar({
  activeSection,
  onSectionChange: _onSectionChange,
  onTagClick: _onTagClick,
  activeTag,
  tags = [],
  onDeleteTag,
  onDropOnCollection,
  collections = [],
  onCreateCollection,
  onDeleteCollection,
  onOpenSettings,
  settingsActive = false,
  className,
}: SidebarProps) {
  const { t } = useTranslation();
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);
  const [collectionDialogOpen, setCollectionDialogOpen] = React.useState(false);
  const [newCollectionName, setNewCollectionName] = React.useState("");
  const [collectionToDelete, setCollectionToDelete] = React.useState<{
    id: string;
    label: string;
  } | null>(null);

  const handleCreateCollection = React.useCallback(() => {
    const name = newCollectionName.trim();
    if (name && onCreateCollection) {
      onCreateCollection(name);
      setNewCollectionName("");
      setCollectionDialogOpen(false);
    }
  }, [newCollectionName, onCreateCollection]);

  const handleDragOver = React.useCallback((e: React.DragEvent, collectionId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverId(collectionId);
  }, []);

  const handleDragLeave = React.useCallback(() => {
    setDragOverId(null);
  }, []);

  const handleDrop = React.useCallback(
    (e: React.DragEvent, collectionId: string) => {
      e.preventDefault();
      setDragOverId(null);
      const templateId = e.dataTransfer.getData("text/plain");
      if (templateId && onDropOnCollection) {
        onDropOnCollection(collectionId, templateId);
      }
    },
    [onDropOnCollection],
  );

  return (
    <aside
      className={cn(
        "bg-card flex h-screen min-h-0 w-[220px] shrink-0 flex-col border-r",
        className,
      )}
      aria-label={t("dashboard.navLabel")}
    >
      {/* Logo */}
      <a
        href={DASHBOARD_HASH.ALL}
        className="focus-visible:ring-ring mb-3 flex h-16 w-full shrink-0 cursor-pointer items-center gap-2.5 px-4 text-left hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset"
        aria-label={t("dashboard.goHome")}
      >
        <div className="flex items-center gap-2.5">
          <Logo size="md" />
          <div className="flex min-w-0 flex-col">
            <span className="text-base font-bold">{t("common.appName")}</span>
            <span className="text-primary text-[10px] font-medium tracking-wider uppercase">
              {t("popup.version", { version: getExtensionVersion() })}
            </span>
          </div>
        </div>
      </a>

      <ScrollArea className="flex-1">
        <div className="px-3 pb-4">
          {/* Library */}
          <div
            className="text-muted-foreground mb-1 px-2 text-[10px] font-semibold tracking-wider uppercase"
            id="sidebar-library-heading"
          >
            {t("dashboard.library")}
          </div>
          <nav className="space-y-0.5" aria-labelledby="sidebar-library-heading">
            {libraryItems.map((item) => (
              <a
                key={item.id}
                href={getLibraryHref(item.id)}
                className={cn(
                  "focus-visible:ring-ring flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset",
                  activeSection === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                aria-current={activeSection === item.id ? "page" : undefined}
              >
                {item.icon}
                <span>{t(item.labelKey)}</span>
              </a>
            ))}
          </nav>

          <Separator className="my-3" />

          {/* Collections — drop targets */}
          <div
            className="mb-1 flex w-full items-center justify-between pl-2"
            id="sidebar-collections-heading"
          >
            <span className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
              {t("dashboard.collections")}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-6 w-6 shrink-0 cursor-pointer"
              onClick={() => setCollectionDialogOpen(true)}
              aria-label={t("dashboard.newCollection")}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <nav className="space-y-0.5" aria-labelledby="sidebar-collections-heading">
            {collections.map((col) => (
              <div
                key={col.id}
                className={cn(
                  "group flex w-full items-center gap-0.5 rounded-md transition-all",
                  dragOverId === col.id && "ring-primary bg-primary/10 text-primary ring-2",
                )}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <a
                  href={DASHBOARD_HASH.collection(col.id)}
                  className={cn(
                    "focus-visible:ring-ring flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset",
                    activeSection === col.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                  aria-current={activeSection === col.id ? "page" : undefined}
                  aria-label={col.label}
                >
                  {collectionIcons[col.id] ?? <FolderClosed className="h-4 w-4" />}
                  <span className="truncate">{col.label}</span>
                </a>
                {onDeleteCollection && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-destructive hover:text-destructive h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCollectionToDelete(col);
                    }}
                    aria-label={t("dashboard.deleteCollection")}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </nav>

          <Dialog open={collectionDialogOpen} onOpenChange={setCollectionDialogOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{t("dashboard.newCollection")}</DialogTitle>
                <DialogDescription className="sr-only">
                  {t("dashboard.newCollectionDescription")}
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreateCollection();
                }}
                className="flex flex-col gap-4"
              >
                <label htmlFor="new-collection-name" className="sr-only">
                  {t("dashboard.collectionName")}
                </label>
                <Input
                  id="new-collection-name"
                  placeholder={t("dashboard.collectionName")}
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  autoFocus
                />
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCollectionDialogOpen(false)}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" disabled={!newCollectionName.trim()}>
                    {t("common.create")}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={!!collectionToDelete}
            onOpenChange={(open) => !open && setCollectionToDelete(null)}
          >
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{t("dashboard.deleteCollection")}</DialogTitle>
                <DialogDescription>{t("dashboard.deleteCollectionWarning")}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCollectionToDelete(null)}>
                  {t("common.cancel")}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (collectionToDelete && onDeleteCollection) {
                      onDeleteCollection(collectionToDelete.id);
                      setCollectionToDelete(null);
                    }
                  }}
                >
                  {t("common.delete")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Separator className="my-3" />

          {/* Tags */}
          <div
            className="text-muted-foreground mb-2 px-2 text-[10px] font-semibold tracking-wider uppercase"
            id="sidebar-tags-heading"
          >
            {t("dashboard.tags")}
          </div>
          <div
            className="flex flex-wrap gap-1.5 px-2"
            role="group"
            aria-labelledby="sidebar-tags-heading"
          >
            {tags.map((tag) => {
              const isActive = activeTag === tag.name;
              const href = isActive
                ? getSectionOnlyHref(activeSection)
                : DASHBOARD_HASH.tag(tag.name);
              return (
                <span key={tag.id} className="group/tag relative inline-flex">
                  <a
                    href={href}
                    className={cn(
                      "focus-visible:ring-ring cursor-pointer rounded-full px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                    )}
                    aria-current={isActive ? "true" : undefined}
                    aria-label={tag.name}
                  >
                    #{tag.name}
                  </a>
                  {onDeleteTag && (
                    <button
                      type="button"
                      className="bg-destructive text-destructive-foreground absolute -top-1 -right-1 flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full opacity-0 transition-opacity group-hover/tag:opacity-100"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDeleteTag(tag.id);
                      }}
                      aria-label={`${t("common.delete")} ${tag.name}`}
                    >
                      <X className="h-2 w-2" />
                    </button>
                  )}
                </span>
              );
            })}
          </div>

          <Separator className="my-3" />

          {/* Help & Docs — same nav pattern as Library / Collections */}
          <div
            className="text-muted-foreground mb-1 px-2 text-[10px] font-semibold tracking-wider uppercase"
            id="sidebar-help-heading"
          >
            {t("dashboard.helpDocs")}
          </div>
          <nav className="space-y-0.5" aria-labelledby="sidebar-help-heading">
            <a
              href={DASHBOARD_HASH.DOCS}
              className={cn(
                "focus-visible:ring-ring flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset",
                activeSection === SECTION.DOCS
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              aria-current={activeSection === SECTION.DOCS ? "page" : undefined}
            >
              <Library className="h-4 w-4" />
              <span>{t("dashboard.viewDocs")}</span>
            </a>
          </nav>
        </div>
      </ScrollArea>

      {/* User profile */}
      <div
        className="mt-auto h-16 border-t px-3 py-3"
        role="region"
        aria-label={t("dashboard.userProfile")}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-sm font-semibold text-amber-500"
            aria-hidden
          >
            SH
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">Suman Hansada</p>
            <p className="text-muted-foreground truncate text-[11px]">{t("dashboard.proMember")}</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn("h-7 w-7", settingsActive && "bg-primary/10 text-primary")}
            aria-label={t("dashboard.settings")}
            aria-current={settingsActive ? "page" : undefined}
            onClick={onOpenSettings}
          >
            <Settings className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
