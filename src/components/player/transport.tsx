import type { ComponentProps, ReactNode } from "react";
import {
  AudioLinesIcon,
  CaptionsIcon,
  ListVideoIcon,
  MaximizeIcon,
  MinimizeIcon,
  PauseIcon,
  PlayIcon,
  Repeat1Icon,
  RepeatIcon,
  RotateCcwIcon,
  RotateCwIcon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SquareIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  audioTrackLabel,
  formatTime,
  MAX_VOLUME,
  muteLabel,
  playbackLabel,
  trackLabel,
  type RepeatMode,
  type MediaTrack,
} from "@/lib/player";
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

type TrackControlProps = {
  label: string;
  tracks: MediaTrack[];
  labelOf: (track: MediaTrack) => string;
  onChange: (id: number) => void;
  onOff?: () => void;
  icon: ReactNode;
  highlighted?: boolean;
};

function TrackControl({
  label,
  tracks,
  labelOf,
  onChange,
  onOff,
  icon,
  highlighted,
}: TrackControlProps) {
  const disabled = tracks.length === 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        render={
          <Control
            label={label}
            disabled={disabled}
            className={cn(highlighted && "bg-muted text-primary")}
          >
            {icon}
          </Control>
        }
      />
      <DropdownMenuContent side="top" align="center" className="max-h-80 w-auto min-w-44">
        <DropdownMenuRadioGroup
          value={tracks.find((track) => track.selected)?.id ?? null}
          onValueChange={(id: number | null) => (id === null ? onOff?.() : onChange(id))}
        >
          {onOff && (
            <DropdownMenuRadioItem value={null} closeOnClick>
              Off
            </DropdownMenuRadioItem>
          )}
          {tracks.map((track) => (
            <DropdownMenuRadioItem key={track.id} value={track.id} closeOnClick>
              {labelOf(track)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const REPEAT_LABEL: Record<RepeatMode, string> = {
  off: "Repeat: off",
  all: "Repeat: all",
  one: "Repeat: one",
};

type TransportProps = {
  repeat: RepeatMode;
  canRepeat: boolean;
  onRepeat: () => void;
  shuffle: boolean;
  canShuffle: boolean;
  onShuffle: () => void;
  currentTime: number | null;
  duration: number | null;
  canPlayPrevious: boolean;
  onPlayPrevious: () => void;
  canPlayNext: boolean;
  onPlayNext: () => void;
  onSeekSlide: (seconds: number) => void;
  onSeekSlideEnd: (seconds: number) => void;
  onSeekForward: () => void;
  onSeekBackward: () => void;
  volume: number | null;
  canChangeVolume: boolean;
  onVolumeSlide: (volume: number) => void;
  onVolumeSlideEnd: (volume: number) => void;
  muted: boolean | null;
  canToggleMute: boolean;
  onToggleMute: () => void;
  canStop: boolean;
  onStop: () => void;
  paused: boolean | null;
  canTogglePlayback: boolean;
  onTogglePlayback: () => void;
  audioTracks: MediaTrack[];
  onAudioTrackChange: (id: number | null) => void;
  subtitles: MediaTrack[];
  onSubtitleChange: (id: number | null) => void;
  fullscreen: boolean;
  canToggleFullscreen: boolean;
  onToggleFullscreen: () => void;
  playlistOpen: boolean;
  onPlaylistToggle: () => void;
};

export function Transport({
  currentTime,
  duration,
  repeat,
  canRepeat,
  onRepeat,
  shuffle,
  canShuffle,
  onShuffle,
  canPlayPrevious,
  onPlayPrevious,
  canPlayNext,
  onPlayNext,
  onSeekSlide,
  onSeekSlideEnd,
  onSeekForward,
  onSeekBackward,
  volume,
  canChangeVolume,
  onVolumeSlide,
  onVolumeSlideEnd,
  muted,
  canToggleMute,
  onToggleMute,
  canStop,
  onStop,
  paused,
  canTogglePlayback,
  onTogglePlayback,
  audioTracks,
  onAudioTrackChange,
  subtitles,
  onSubtitleChange,
  fullscreen,
  canToggleFullscreen,
  onToggleFullscreen,
  playlistOpen,
  onPlaylistToggle,
}: TransportProps) {
  const showHours = (duration ?? 0) >= 3600;

  return (
    <footer
      aria-label="Playback controls"
      className={cn(
        "shrink-0 pt-2 pb-2.5",
        fullscreen ? "rounded-2xl border bg-background/85 px-4 shadow-2xl" : "border-t bg-background px-3",
      )}
    >
      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span aria-label="Elapsed time">{formatTime(currentTime, showHours)}</span>
        <Slider
          aria-label="Seek"
          value={[Math.min(currentTime ?? 0, duration ?? 0)]}
          max={duration || 1}
          disabled={duration === null}
          onValueChange={(value) => onSeekSlide([value].flat()[0])}
          onValueCommitted={(value) => onSeekSlideEnd([value].flat()[0])}
          className="flex-1 *:cursor-pointer *:py-2"
        />
        <span aria-label="Duration">{formatTime(duration, showHours)}</span>
      </div>

      <div className="mt-1.5 flex items-center gap-3">
        <Control
          label={`${playbackLabel(paused)} (Space)`}
          variant="outline"
          className="size-10 gap-0"
          disabled={!canTogglePlayback}
          onClick={onTogglePlayback}
        >
          {paused !== false && (
            <PlayIcon className={cn("fill-current", paused === null ? "size-4" : "size-5")} />
          )}
          {paused !== true && (
            <PauseIcon className={cn("fill-current", paused === null ? "size-4" : "size-5")} />
          )}
        </Control>

        <div className="flex items-center gap-0.5">
          <Control label="Previous (P)" disabled={!canPlayPrevious} onClick={onPlayPrevious}>
            <SkipBackIcon />
          </Control>
          <Control
            label="Back 10 s (←)"
            disabled={duration === null}
            onClick={onSeekBackward}
          >
            <RotateCcwIcon />
          </Control>
          <Control label="Stop" disabled={!canStop} onClick={onStop}>
            <SquareIcon />
          </Control>
          <Control
            label="Forward 10 s (→)"
            disabled={duration === null}
            onClick={onSeekForward}
          >
            <RotateCwIcon />
          </Control>
          <Control label="Next (N)" disabled={!canPlayNext} onClick={onPlayNext}>
            <SkipForwardIcon />
          </Control>
        </div>

        <div className="flex items-center gap-0.5 border-l pl-3">
          <Control
            label={fullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
            disabled={!canToggleFullscreen}
            onClick={onToggleFullscreen}
          >
            {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
          </Control>
          <TrackControl
            label="Audio track"
            icon={<AudioLinesIcon />}
            tracks={audioTracks}
            labelOf={audioTrackLabel}
            onChange={onAudioTrackChange}
            onOff={() => onAudioTrackChange(null)}
          />
          <TrackControl
            label="Subtitles"
            icon={<CaptionsIcon />}
            tracks={subtitles}
            labelOf={trackLabel}
            onChange={onSubtitleChange}
            onOff={() => onSubtitleChange(null)}
            highlighted={subtitles.some((track) => track.selected)}
          />
          {!fullscreen && (
            <Control
              label={playlistOpen ? "Hide playlist" : "Show playlist"}
              aria-pressed={playlistOpen}
              className="aria-pressed:bg-muted aria-pressed:text-primary"
              onClick={onPlaylistToggle}
            >
              <ListVideoIcon />
            </Control>
          )}
          <Control
            label={REPEAT_LABEL[repeat]}
            aria-pressed={repeat !== "off"}
            className="aria-pressed:bg-muted aria-pressed:text-primary"
            disabled={!canRepeat}
            onClick={onRepeat}
          >
            {repeat === "one" ? <Repeat1Icon /> : <RepeatIcon />}
          </Control>
          <Control
            label={shuffle ? "Shuffle: on" : "Shuffle: off"}
            aria-pressed={shuffle}
            className="aria-pressed:bg-muted aria-pressed:text-primary"
            disabled={!canShuffle}
            onClick={onShuffle}
          >
            <ShuffleIcon />
          </Control>
        </div>

        <div className="ml-auto flex items-center gap-0.5">
          <Control
            label={`${muteLabel(muted)} (M)`}
            disabled={!canToggleMute}
            onClick={onToggleMute}
          >
            {muted ? <VolumeXIcon /> : <Volume2Icon />}
          </Control>
          <Slider
            aria-label="Volume"
            value={[Math.min(volume ?? 0, MAX_VOLUME)]}
            max={MAX_VOLUME}
            disabled={!canChangeVolume}
            onValueChange={(value) => onVolumeSlide([value].flat()[0])}
            onValueCommitted={(value) => onVolumeSlideEnd([value].flat()[0])}
            className="mr-2 w-24! *:cursor-pointer *:py-2 max-sm:hidden"
          />
          <span
            aria-label="Volume level"
            className="w-9 text-right text-xs text-muted-foreground tabular-nums"
          >
            {volume === null ? "--" : `${Math.round(volume)}%`}
          </span>
        </div>
      </div>
    </footer>
  );
}
