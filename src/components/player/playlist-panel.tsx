import { ListMusicIcon, PlayIcon, PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fileName, type PlaylistItem } from "@/lib/player";
import { cn } from "@/lib/utils";

type PlaylistPanelProps = {
  items: PlaylistItem[];
  error: string | null;
  canAdd: boolean;
  onAdd: () => void;
  onPlay: (id: number) => void;
  onRemove: (id: number) => void;
  onClose: () => void;
};

export function PlaylistPanel({ items, error, canAdd, onAdd, onPlay, onRemove, onClose }: PlaylistPanelProps) {
  return (
    <aside
      aria-label="Playlist"
      className="flex w-64 shrink-0 flex-col border-l bg-background max-sm:absolute max-sm:inset-y-0 max-sm:right-0"
    >
      <div className="flex h-10 shrink-0 items-center gap-0.5 border-b pr-1.5 pl-3">
        <h2 className="mr-auto text-sm font-medium">
          Playlist
          {items.length > 0 && (
            <span className="ml-1.5 text-xs font-normal text-muted-foreground tabular-nums">
              {items.length}
            </span>
          )}
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Add files to playlist"
          disabled={!canAdd}
          onClick={onAdd}
        >
          <PlusIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Close playlist" onClick={onClose}>
          <XIcon />
        </Button>
      </div>

      {error && (
        <p role="alert" className="border-b px-3 py-2 text-xs break-words text-destructive">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground">
          <ListMusicIcon className="size-6" strokeWidth={1.5} />
          <p>Your playlist is empty</p>
        </div>
      ) : (
        <ol className="min-h-0 flex-1 overflow-y-auto py-1">
          {items.map((item, index) => (
            <li
              key={item.id}
              aria-current={item.current || undefined}
              title={item.filename}
              className={cn(
                "group flex h-8 items-center pr-1.5 text-sm hover:bg-muted/50",
                item.current && "bg-muted font-medium text-primary hover:bg-muted",
              )}
            >
              <button
                type="button"
                className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 pr-2 pl-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                onClick={() => {
                  if (!item.current) onPlay(item.id);
                }}
              >
                <span className="flex w-5 shrink-0 justify-end text-xs text-muted-foreground tabular-nums">
                  {item.current ? <PlayIcon className="size-3 fill-primary text-primary" /> : index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate">{item.title ?? fileName(item.filename)}</span>
              </button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${item.title ?? fileName(item.filename)} from playlist`}
                className="size-6 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() => onRemove(item.id)}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
