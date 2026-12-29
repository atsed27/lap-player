import { FilmIcon, FolderOpenIcon, LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EngineStatus } from "@/lib/player";

type StageProps = {
  engine: EngineStatus;
  audioOnly: boolean;
  onOpen: () => void;
  onToggleFullscreen?: () => void;
};

export function Stage({ engine, audioOnly, onOpen, onToggleFullscreen }: StageProps) {
  const opening = engine.state === "opening";

  if (engine.state === "opened") {
    return (
      <section
        aria-label="Video"
        className="flex min-w-0 flex-1 items-center justify-center"
        onDoubleClick={onToggleFullscreen}
      >
        {audioOnly && (
          <img
            src="/icon.svg"
            alt=""
            draggable={false}
            className="size-56 max-h-[60%] max-w-[60%] object-contain"
          />
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Video"
      className="flex min-w-0 flex-1 flex-col items-center justify-center overflow-auto bg-transparent p-6 text-center text-foreground"
    >
      <FilmIcon className="mb-4 size-12 text-muted-foreground" strokeWidth={1.25} />
      <h2 className="max-w-full truncate text-lg font-medium">
        Nothing playing
      </h2>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Open a video to start watching.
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
