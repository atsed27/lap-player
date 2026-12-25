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
import type { Theme } from "@/lib/theme";

// Actions waiting for a backend command, split into separated groups.
// They render disabled until they are connected.
const PENDING_MENUS: { label: string; groups: string[][] }[] = [
  {
    label: "Media",
    groups: [["Open File…", "Open Folder…", "Open Network Stream…"], ["Open Recent"]],
  },
  {
    label: "Playback",
    groups: [
      ["Play", "Stop"],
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

type AppMenubarProps = {
  playlistOpen: boolean;
  onPlaylistOpenChange: (open: boolean) => void;
  statusBarOpen: boolean;
  onStatusBarOpenChange: (open: boolean) => void;
  theme: Theme;
  isDark: boolean;
  onThemeChange: (theme: Theme) => void;
};

export function AppMenubar(props: AppMenubarProps) {
  const themeLabel = props.isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <header className="flex h-10 shrink-0 items-center gap-2 border-b px-3">
      <div className="flex items-center gap-2 pr-1">
        <span className="grid size-5 place-items-center rounded-md bg-primary text-primary-foreground">
          <PlayIcon className="size-3 fill-current" />
        </span>
        <h1 className="text-sm font-semibold tracking-tight max-sm:sr-only">LapPlayer</h1>
      </div>

      <Menubar className="border-none">
        {PENDING_MENUS.map((menu) => (
          <MenubarMenu key={menu.label}>
            <MenubarTrigger className="px-2 font-normal">{menu.label}</MenubarTrigger>
            <MenubarContent className="min-w-52">
              {menu.groups.map((items, index) => (
                <Fragment key={items[0]}>
                  {index > 0 && <MenubarSeparator />}
                  {items.map((item) => (
                    <MenubarItem key={item} disabled>
                      {item}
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
