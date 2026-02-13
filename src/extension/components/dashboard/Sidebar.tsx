import React from "react";
import { useTranslation } from "react-i18next";
import {
  LayoutGrid,
  Star,
  Clock,
  FolderClosed,
  PenLine,
  Code2,
  Briefcase,
  Plus,
  Settings,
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

interface SidebarItem {
  id: string;
  labelKey: string;
  icon: React.ReactNode;
}

const libraryItems: SidebarItem[] = [
  { id: "all", labelKey: "dashboard.allTemplates", icon: <LayoutGrid className="h-4 w-4" /> },
  { id: "favorites", labelKey: "dashboard.favorites", icon: <Star className="h-4 w-4" /> },
  { id: "recent", labelKey: "dashboard.recent", icon: <Clock className="h-4 w-4" /> },
];

const collectionIcons: Record<string, React.ReactNode> = {
  "col-professional": <Briefcase className="h-4 w-4" />,
  "col-coding": <Code2 className="h-4 w-4" />,
  "col-writing": <PenLine className="h-4 w-4" />,
};

const defaultTags = ["#marketing", "#python", "#blog", "#debugging"];

interface SidebarProps {
  activeSection: string;
  onSectionChange: (id: string) => void;
  onTagClick?: (tag: string) => void;
  activeTag?: string | null;
  onDropOnCollection?: (collectionId: string, templateId: string) => void;
  collections?: Array<{ id: string; label: string }>;
  onCreateCollection?: (label: string) => void;
  className?: string;
}

export function Sidebar({
  activeSection,
  onSectionChange,
  onTagClick,
  activeTag,
  onDropOnCollection,
  collections = [],
  onCreateCollection,
  className,
}: SidebarProps) {
  const { t } = useTranslation();
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);
  const [collectionDialogOpen, setCollectionDialogOpen] = React.useState(false);
  const [newCollectionName, setNewCollectionName] = React.useState("");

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
      className={cn("bg-card flex h-full w-[220px] shrink-0 flex-col border-r", className)}
      aria-label={t("dashboard.navLabel")}
    >
      {/* Logo */}
      <button
        type="button"
        onClick={() => onSectionChange("all")}
        className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-5 text-left hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        aria-label={t("dashboard.goHome")}
      >
        <Logo size="md" />
        <span className="text-base font-bold">{t("common.appName")}</span>
      </button>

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
              <button
                key={item.id}
                type="button"
                onClick={() => onSectionChange(item.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  activeSection === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                aria-current={activeSection === item.id ? "page" : undefined}
              >
                {item.icon}
                <span>{t(item.labelKey)}</span>
              </button>
            ))}
          </nav>

          <Separator className="my-3" />

          {/* Collections — drop targets */}
          <div
            className="mb-1 flex items-center justify-between px-2"
            id="sidebar-collections-heading"
          >
            <span className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
              {t("dashboard.collections")}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-5 w-5 cursor-pointer"
              onClick={() => setCollectionDialogOpen(true)}
              aria-label={t("dashboard.newCollection")}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <nav className="space-y-0.5" aria-labelledby="sidebar-collections-heading">
            {collections.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => onSectionChange(col.id)}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  activeSection === col.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  dragOverId === col.id && "ring-primary bg-primary/10 text-primary ring-2",
                )}
                aria-current={activeSection === col.id ? "page" : undefined}
                aria-label={col.label}
              >
                {collectionIcons[col.id] ?? <FolderClosed className="h-4 w-4" />}
                <span>{col.label}</span>
              </button>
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
            {defaultTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick?.(tag)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  activeTag === tag
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                )}
                aria-current={activeTag === tag ? "true" : undefined}
                aria-label={tag}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </ScrollArea>

      {/* User profile */}
      <div
        className="mt-auto border-t px-3 py-3"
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
            className="h-7 w-7"
            aria-label={t("dashboard.settings")}
          >
            <Settings className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
