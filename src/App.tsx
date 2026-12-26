import { useEffect, useState } from "react";
import { AppMenubar } from "@/components/player/app-menubar";
import { PlaylistPanel } from "@/components/player/playlist-panel";
import { Stage } from "@/components/player/stage";
import { StatusBar } from "@/components/player/status-bar";
import { Transport } from "@/components/player/transport";
import {
  openVideo,
  startPlayer,
  togglePlayback,
  type EngineStatus,
} from "@/lib/player";
import { useTheme } from "@/lib/theme";

// Temporary: replace with a file picker.
const VIDEO_PATH =
  "/home/danilap/Downloads/telegram/Dune.Part.Two.2024.720p.AMZN.WEBRip.x264- @apple_movies101.mkv";

function App() {
  const [engine, setEngine] = useState<EngineStatus>({ state: "starting" });
  // null until a video is opened. Tracked here, so pausing in mpv's own window isn't seen.
  const [paused, setPaused] = useState<boolean | null>(null);
  const [playlistOpen, setPlaylistOpen] = useState(true);
  const [statusBarOpen, setStatusBarOpen] = useState(true);
  const { theme, setTheme, isDark } = useTheme();

  // Launch mpv with the app so the first video opens quickly.
  useEffect(() => {
    // Only leave "starting": the user may already have opened a video.
    const finishStarting = (next: EngineStatus) =>
      setEngine((current) => (current.state === "starting" ? next : current));

    startPlayer().then(
      () => finishStarting({ state: "ready" }),
      (error) => {
        console.error("Failed to start mpv:", error);
        finishStarting({ state: "error", message: `Couldn't start mpv: ${error}` });
      },
    );
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey && !event.repeat && event.key.toLowerCase() === "l") {
        event.preventDefault();
        setPlaylistOpen((open) => !open);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const canTogglePlayback = engine.state === "opened";

  async function handleOpen(path: string) {
    setEngine({ state: "opening" });
    try {
      await openVideo(path);
      // A new mpv starts playing; a running one keeps its pause state between files.
      setPaused((current) => current ?? false);
      setEngine({ state: "opened", path });
    } catch (error) {
      console.error("Failed to open video:", error);
      setEngine({ state: "error", message: `Couldn't open the video: ${error}` });
    }
  }

  async function handleTogglePlayback() {
    try {
      const next = await togglePlayback();
      // Use the backend's answer when it sends one, otherwise flip our own.
      setPaused((current) => next ?? !current);
    } catch (error) {
      console.error("Failed to toggle playback:", error);
      setPaused(null);
      setEngine({ state: "error", message: `Couldn't play or pause: ${error}` });
    }
  }

  // Space plays/pauses wherever the focus is, like VLC. Buttons still work with Enter.
  useEffect(() => {
    if (!canTogglePlayback) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== " " || event.ctrlKey || event.altKey || event.metaKey) return;

      // Leave Space alone while typing or choosing from an open menu.
      const target = event.target as Element;
      if (target.closest("input:not([type=range]), textarea, [contenteditable], [role=menu]")) return;

      // Also stops a focused button from being clicked by the same key press.
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) handleTogglePlayback();
    }

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [canTogglePlayback]);

  return (
    <div className="flex h-screen flex-col overflow-hidden select-none">
      <AppMenubar
        paused={paused}
        canTogglePlayback={canTogglePlayback}
        onTogglePlayback={handleTogglePlayback}
        playlistOpen={playlistOpen}
        onPlaylistOpenChange={setPlaylistOpen}
        statusBarOpen={statusBarOpen}
        onStatusBarOpenChange={setStatusBarOpen}
        theme={theme}
        isDark={isDark}
        onThemeChange={setTheme}
      />

      <main className="relative flex min-h-0 flex-1">
        <Stage engine={engine} onOpen={() => handleOpen(VIDEO_PATH)} />
        {playlistOpen && <PlaylistPanel onClose={() => setPlaylistOpen(false)} />}
      </main>

      <Transport
        paused={paused}
        canTogglePlayback={canTogglePlayback}
        onTogglePlayback={handleTogglePlayback}
        playlistOpen={playlistOpen}
        onPlaylistToggle={() => setPlaylistOpen((open) => !open)}
      />
      {statusBarOpen && <StatusBar engine={engine} />}
    </div>
  );
}

export default App;
