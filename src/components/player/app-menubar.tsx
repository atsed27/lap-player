import { Fragment } from "react";
import { PlayIcon } from "lucide-react";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";
import {
  audioTrackLabel,
  muteLabel,
  playbackLabel,
  trackLabel,
  type MediaTrack,
} from "@/lib/player";

const MENUS: { label: string; groups: string[][] }[] = [
  {
    label: "Media",
    groups: [["Open File…", "Open Folder…", "Open Network Stream…"], ["Open Recent"]],
  },
  {
    label: "Playback",
    groups: [
      ["Play / Pause", "Stop"],
      ["Previous", "Next"],
      ["Jump Back 10 s", "Jump Forward 10 s"],
      ["Speed"],
    ],
  },
  {
    label: "Audio",
    groups: [["Audio Track", "Audio Device"], ["Increase Volume", "Decrease Volume", "Mute"]],
  },
  {
    label: "Video",
    groups: [["Video Track", "Aspect Ratio"], ["Fullscreen", "Take Snapshot"]],
  },
  {
    label: "Subtitles",
    groups: [["Add Subtitle File…", "Subtitle Track"]],
  },
];

const SHORTCUTS: Record<string, string | undefined> = {
  "Play / Pause": "Space",
  Fullscreen: "F",
  "Jump Back 10 s": "←",
  "Jump Forward 10 s": "→",
  "Increase Volume": "↑",
  "Decrease Volume": "↓",
  Mute: "M",
  Previous: "P",
  Next: "N",
};

type TrackMenuProps = {
  label: string;
  tracks: MediaTrack[];
  labelOf: (track: MediaTrack) => string;
  onChange: (id: number) => void;
  onOff?: () => void;
};

function TrackMenu({ label, tracks, labelOf, onChange, onOff }: TrackMenuProps) {
  return (
    <MenubarSub>
      <MenubarSubTrigger
        disabled={tracks.length === 0}
        className="data-disabled:pointer-events-none data-disabled:opacity-50"
      >
        {label}
      </MenubarSubTrigger>
      <MenubarSubContent className="max-h-80 min-w-44 overflow-y-auto">
        <MenubarRadioGroup
          value={tracks.find((track) => track.selected)?.id ?? null}
          onValueChange={(id: number | null) => (id === null ? onOff?.() : onChange(id))}
        >
          {onOff && (
            <MenubarRadioItem value={null} closeOnClick>
              Off
            </MenubarRadioItem>
          )}
          {tracks.map((track) => (
            <MenubarRadioItem key={track.id} value={track.id} closeOnClick>
              {labelOf(track)}
            </MenubarRadioItem>
          ))}
        </MenubarRadioGroup>
      </MenubarSubContent>
    </MenubarSub>
  );
}

type AppMenubarProps = {
  audioTracks: MediaTrack[];
  onAudioTrackChange: (id: number | null) => void;
  subtitles: MediaTrack[];
  onSubtitleChange: (id: number | null) => void;
  canToggleFullscreen: boolean;
  onToggleFullscreen: () => void;
  canOpen: boolean;
  onOpen: () => void;
  canPlayPrevious: boolean;
  onPlayPrevious: () => void;
  canPlayNext: boolean;
  onPlayNext: () => void;
  canSeek: boolean;
  onSeekForward: () => void;
  onSeekBackward: () => void;
  canChangeVolume: boolean;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  muted: boolean | null;
  canToggleMute: boolean;
  onToggleMute: () => void;
  canStop: boolean;
  onStop: () => void;
  paused: boolean | null;
  canTogglePlayback: boolean;
  onTogglePlayback: () => void;
  playlistOpen: boolean;
  onPlaylistOpenChange: (open: boolean) => void;
  statusBarOpen: boolean;
  onStatusBarOpenChange: (open: boolean) => void;
};

export function AppMenubar(props: AppMenubarProps) {
  const connected: Record<string, { enabled: boolean; run: () => void } | undefined> = {
    Fullscreen: { enabled: props.canToggleFullscreen, run: props.onToggleFullscreen },
    "Open File…": { enabled: props.canOpen, run: props.onOpen },
    "Play / Pause": { enabled: props.canTogglePlayback, run: props.onTogglePlayback },
    "Jump Back 10 s": { enabled: props.canSeek, run: props.onSeekBackward },
    "Jump Forward 10 s": { enabled: props.canSeek, run: props.onSeekForward },
    "Increase Volume": { enabled: props.canChangeVolume, run: props.onVolumeUp },
    "Decrease Volume": { enabled: props.canChangeVolume, run: props.onVolumeDown },
    Mute: { enabled: props.canToggleMute, run: props.onToggleMute },
    Previous: { enabled: props.canPlayPrevious, run: props.onPlayPrevious },
    Next: { enabled: props.canPlayNext, run: props.onPlayNext },
    Stop: { enabled: props.canStop, run: props.onStop },
  };

  const trackMenus: Record<string, Omit<TrackMenuProps, "label"> | undefined> = {
    "Audio Track": {
      tracks: props.audioTracks,
      labelOf: audioTrackLabel,
      onChange: props.onAudioTrackChange,
      onOff: () => props.onAudioTrackChange(null),
    },
    "Subtitle Track": {
      tracks: props.subtitles,
      labelOf: trackLabel,
      onChange: props.onSubtitleChange,
      onOff: () => props.onSubtitleChange(null),
    },
  };

  return (
    <header className="flex h-10 shrink-0 items-center gap-2 border-b bg-background px-3">
      <div className="flex items-center gap-2 pr-1">
        <span className="grid size-5 place-items-center rounded-md bg-primary text-primary-foreground">
          <PlayIcon className="size-3 fill-current" />
        </span>
        <h1 className="text-sm font-semibold tracking-tight max-sm:sr-only">LapPlayer</h1>
      </div>

      <Menubar className="border-none">
        {MENUS.map((menu) => (
          <MenubarMenu key={menu.label}>
            <MenubarTrigger className="px-2 font-normal">{menu.label}</MenubarTrigger>
            <MenubarContent className="min-w-52">
              {menu.groups.map((items, index) => (
                <Fragment key={items[0]}>
                  {index > 0 && <MenubarSeparator />}
                  {items.map((item) => trackMenus[item] ? (
                    <TrackMenu key={item} label={item} {...trackMenus[item]} />
                  ) : (
                    <MenubarItem
                      key={item}
                      disabled={!connected[item]?.enabled}
                      onClick={connected[item]?.run}
                    >
                      {item === "Play / Pause"
                        ? playbackLabel(props.paused)
                        : item === "Mute"
                          ? muteLabel(props.muted)
                          : item}
                      {SHORTCUTS[item] && <MenubarShortcut>{SHORTCUTS[item]}</MenubarShortcut>}
                    </MenubarItem>
                  ))}
                </Fragment>
              ))}
            </MenubarContent>
          </MenubarMenu>
        ))}

        <MenubarMenu>
          <MenubarTrigger className="px-2 font-normal">View</MenubarTrigger>
          <MenubarContent className="min-w-52">
            <MenubarCheckboxItem
              checked={props.playlistOpen}
              onCheckedChange={props.onPlaylistOpenChange}
            >
              Playlist
              <MenubarShortcut>Ctrl+L</MenubarShortcut>
            </MenubarCheckboxItem>
            <MenubarCheckboxItem
              checked={props.statusBarOpen}
              onCheckedChange={props.onStatusBarOpenChange}
            >
              Status Bar
            </MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </header>
  );
}
