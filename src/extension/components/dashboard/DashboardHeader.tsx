import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "./SearchBar";
import { ThemeToggle } from "../shared/ThemeToggle";

interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreateNew: () => void;
}

export function DashboardHeader({
  searchQuery,
  onSearchChange,
  onCreateNew,
}: DashboardHeaderProps) {
  return (
    <header className="bg-background flex items-center gap-4 border-b px-6 py-3">
      <SearchBar value={searchQuery} onChange={onSearchChange} className="max-w-md flex-1" />
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <Button onClick={onCreateNew} className="gap-2">
          <Plus className="h-4 w-4" />
          Create New Template
        </Button>
      </div>
    </header>
  );
}
