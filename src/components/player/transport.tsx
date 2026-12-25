import type { ComponentProps } from "react";
import {
  ListVideoIcon,
  MaximizeIcon,
  PlayIcon,
  RepeatIcon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SquareIcon,
  Volume2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type ControlProps = ComponentProps<typeof Button> & { label: string };

function Control({ label, className, ...props }: ControlProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            // keeps the tooltip reachable while the control is disabled
            focusableWhenDisabled
            className={cn("aria-disabled:cursor-default aria-disabled:opacity-50", className)}
            {...props}
          />
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

type TransportProps = {
  playlistOpen: boolean;
  onPlaylistToggle: () => void;
};

// Disabled controls are waiting for their backend commands.
export function Transport({ playlistOpen, onPlaylistToggle }: TransportProps) {
  return (
    <footer aria-label="Playback controls" className="shrink-0 border-t px-3 pt-2 pb-2.5">
      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span aria-label="Elapsed time">--:--</span>
        <Slider aria-label="Seek" value={[0]} disabled className="flex-1" />
        <span aria-label="Duration">--:--</span>
      </div>

      {/* Same order as VLC: play, skip/stop, view, modes, then volume on the right. */}
      <div className="mt-1.5 flex items-center gap-3">
        <Control label="Play" variant="outline" className="size-10" disabled>
          <PlayIcon className="size-5 fill-current" />
        </Control>

        <div className="flex items-center gap-0.5">
          <Control label="Previous" disabled>
            <SkipBackIcon />
          </Control>
          <Control label="Stop" disabled>
            <SquareIcon />
          </Control>
          <Control label="Next" disabled>
            <SkipForwardIcon />
          </Control>
        </div>

        <div className="flex items-center gap-0.5 border-l pl-3">
          <Control label="Fullscreen" disabled>
            <MaximizeIcon />
          </Control>
          <Control
            label={playlistOpen ? "Hide playlist" : "Show playlist"}
            aria-pressed={playlistOpen}
            className="aria-pressed:bg-muted aria-pressed:text-primary"
            onClick={onPlaylistToggle}
          >
            <ListVideoIcon />
          </Control>
          <Control label="Repeat" disabled>
            <RepeatIcon />
          </Control>
          <Control label="Shuffle" disabled>
            <ShuffleIcon />
          </Control>
        </div>

        <div className="ml-auto flex items-center gap-0.5">
          <Control label="Mute" disabled>
            <Volume2Icon />
          </Control>
          <Slider aria-label="Volume" value={[100]} disabled className="mr-2 w-24! max-sm:hidden" />
        </div>
      </div>
    </footer>
  );
}
