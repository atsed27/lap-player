import { Fragment } from "react";
import { MoonIcon, PlayIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { playbackLabel } from "@/lib/player";
import type { Theme } from "@/lib/theme";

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
  "Jump Back 10 s": "←",
  "Jump Forward 10 s": "→",
  "Increase Volume": "↑",
  "Decrease Volume": "↓",
};

type AppMenubarProps = {
  canSeek: boolean;
  onSeekForward: () => void;
  onSeekBackward: () => void;
  canChangeVolume: boolean;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  canStop: boolean;
  onStop: () => void;
  paused: boolean | null;
  canTogglePlayback: boolean;
  onTogglePlayback: () => void;
  playlistOpen: boolean;
  onPlaylistOpenChange: (open: boolean) => void;
  statusBarOpen: boolean;
  onStatusBarOpenChange: (open: boolean) => void;
  theme: Theme;
  isDark: boolean;
  onThemeChange: (theme: Theme) => void;
};

export function AppMenubar(props: AppMenubarProps) {
  const connected: Record<string, { enabled: boolean; run: () => void } | undefined> = {
    "Play / Pause": { enabled: props.canTogglePlayback, run: props.onTogglePlayback },
    "Jump Back 10 s": { enabled: props.canSeek, run: props.onSeekBackward },
    "Jump Forward 10 s": { enabled: props.canSeek, run: props.onSeekForward },
    "Increase Volume": { enabled: props.canChangeVolume, run: props.onVolumeUp },
    "Decrease Volume": { enabled: props.canChangeVolume, run: props.onVolumeDown },
    Stop: { enabled: props.canStop, run: props.onStop },
  };
  const themeLabel = props.isDark ? "Switch to light mode" : "Switch to dark mode";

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
                  {items.map((item) => (
                    <MenubarItem
                      key={item}
                      disabled={!connected[item]?.enabled}
                      onClick={connected[item]?.run}
                    >
                      {item === "Play / Pause" ? playbackLabel(props.paused) : item}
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
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger inset>Theme</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarRadioGroup
                  value={props.theme}
                  onValueChange={(value) => props.onThemeChange(value as Theme)}
                >
                  <MenubarRadioItem value="system">System</MenubarRadioItem>
                  <MenubarRadioItem value="light">Light</MenubarRadioItem>
                  <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
                </MenubarRadioGroup>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>

      <Button
        variant="ghost"
        size="icon-sm"
        className="ml-auto"
        aria-label={themeLabel}
        title={themeLabel}
        onClick={() => props.onThemeChange(props.isDark ? "light" : "dark")}
      >
        {props.isDark ? <SunIcon /> : <MoonIcon />}
      </Button>
    </header>
  );
}
