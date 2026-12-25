import { FilmIcon, FolderOpenIcon, LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EngineStatus } from "@/lib/player";

type StageProps = {
  engine: EngineStatus;
  onOpen: () => void;
};

// The video area. Always dark, like the letterbox around a video.
export function Stage({ engine, onOpen }: StageProps) {
  const opening = engine.state === "opening";

  return (
    <section
      aria-label="Video"
      className="dark flex min-w-0 flex-1 flex-col items-center justify-center overflow-auto bg-black p-6 text-center text-foreground"
    >
      <FilmIcon className="mb-4 size-12 text-muted-foreground" strokeWidth={1.25} />
      <h2 className="max-w-full truncate text-lg font-medium">
        {engine.state === "opened" ? engine.path.split("/").pop() : "Nothing playing"}
      </h2>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {engine.state === "opened"
          ? "Opened in the mpv window."
          : "Open a video to start watching."}
      </p>

      <Button variant="outline" size="lg" className="mt-5 px-4" disabled={opening} onClick={onOpen}>
        {opening ? <LoaderCircleIcon className="animate-spin" /> : <FolderOpenIcon />}
        {opening ? "Opening…" : "Open Video"}
      </Button>

      {engine.state === "error" && (
        <p role="alert" className="mt-4 max-w-md text-sm break-words text-destructive">
          {engine.message}
        </p>
      )}
    </section>
  );
}
