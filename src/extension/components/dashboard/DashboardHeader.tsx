import React from "react";
import { Download, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "./SearchBar";
import { ThemeToggle } from "../shared/ThemeToggle";

interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreateNew: () => void;
  onExport?: () => void;
  onImport?: (file: File) => void;
}

export function DashboardHeader({
  searchQuery,
  onSearchChange,
  onCreateNew,
  onExport,
  onImport,
}: DashboardHeaderProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && onImport) {
        onImport(file);
        e.target.value = "";
      }
    },
    [onImport],
  );

  return (
    <header className="bg-background flex items-center gap-4 border-b px-6 py-3">
      <SearchBar value={searchQuery} onChange={onSearchChange} className="max-w-md flex-1" />
      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          title="Import templates (JSON)"
        >
          <Upload className="h-4 w-4" />
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button variant="outline" size="icon" onClick={onExport} title="Export templates (JSON)">
          <Download className="h-4 w-4" />
        </Button>
        <ThemeToggle />
        <Button onClick={onCreateNew} className="gap-2">
          <Plus className="h-4 w-4" />
          Create New Template
        </Button>
      </div>
    </header>
  );
}
