import type { EngineStatus } from "@/lib/player";
import { cn } from "@/lib/utils";

const STATUS = {
  starting: { label: "Starting mpv…", dot: "bg-primary" },
  ready: { label: "mpv ready", dot: "bg-emerald-500" },
  opening: { label: "Opening video…", dot: "bg-primary" },
  opened: { label: "Video sent to mpv", dot: "bg-emerald-500" },
  error: { label: "mpv error", dot: "bg-destructive" },
} satisfies Record<EngineStatus["state"], { label: string; dot: string }>;

export function StatusBar({ engine }: { engine: EngineStatus }) {
  const { label, dot } = STATUS[engine.state];

  return (
    <div
      role="status"
      className="flex h-6 shrink-0 items-center gap-2 border-t px-3 text-xs text-muted-foreground"
    >
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </div>
  );
}
