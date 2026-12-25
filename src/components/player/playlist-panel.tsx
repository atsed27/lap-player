import { ListMusicIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PlaylistPanel({ onClose }: { onClose: () => void }) {
  return (
    <aside
      aria-label="Playlist"
      className="flex w-64 shrink-0 flex-col border-l bg-background max-sm:absolute max-sm:inset-y-0 max-sm:right-0"
    >
      <div className="flex h-10 shrink-0 items-center justify-between border-b pr-1.5 pl-3">
        <h2 className="text-sm font-medium">Playlist</h2>
        <Button variant="ghost" size="icon-sm" aria-label="Close playlist" onClick={onClose}>
          <XIcon />
        </Button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground">
        <ListMusicIcon className="size-6" strokeWidth={1.5} />
        <p>Your playlist is empty</p>
      </div>
    </aside>
  );
}
