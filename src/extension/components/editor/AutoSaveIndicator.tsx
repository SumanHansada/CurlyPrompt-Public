import { CheckCircle2 } from "lucide-react";

interface AutoSaveIndicatorProps {
  lastSaved: Date | null;
}

export function AutoSaveIndicator({ lastSaved }: AutoSaveIndicatorProps) {
  if (!lastSaved) return null;

  const timeAgo = getTimeAgo(lastSaved);

  return (
    <div className="text-success flex items-center gap-1.5 text-xs">
      <CheckCircle2 className="h-3.5 w-3.5" />
      <span>Auto-saved {timeAgo}</span>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "just now";
  if (minutes === 1) return "1 minute ago";
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "1 hour ago";
  return `${hours} hours ago`;
}
