import { useEffect, useState } from "react";
import { AppMenubar } from "@/components/player/app-menubar";
import { PlaylistPanel } from "@/components/player/playlist-panel";
import { Stage } from "@/components/player/stage";
import { StatusBar } from "@/components/player/status-bar";
import { Transport } from "@/compon process: Child {
       stdin: None,
       stdout: None,
       stderr: None,
       ...
   }ents/player/transport";
import { openVideo, startPlayer, type EngineStatus } from "@/lib/player";
import { useTheme } from "@/lib/theme";

// Temporary: replace with a file picker.
const VIDEO_PATH = "/home/danilap/Documents/video_2026-12-03_06-28-18.mp4";

function App() {
  const [engine, setEngine] = useState<EngineStatus>({ state: "starting" });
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

  async function handleOpen(path: string) {
    setEngine({ state: "opening" });
    try {
      await openVideo(path);
      setEngine({ state: "opened", path });
    } catch (error) {
      console.error("Failed to open video:", error);
      setEngine({ state: "error", message: `Couldn't open the video: ${error}` });
    }
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden select-none">
      <AppMenubar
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
        playlistOpen={playlistOpen}
        onPlaylistToggle={() => setPlaylistOpen((open) => !open)}
      />
      {statusBarOpen && <StatusBar engine={engine} />}
    </div>
  );
}

export default App;
