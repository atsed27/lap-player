import { useEffect, useRef, useState } from "react";
import { AppMenubar } from "@/components/player/app-menubar";
import { PlaylistPanel } from "@/components/player/playlist-panel";
import { Stage } from "@/components/player/stage";
import { StatusBar } from "@/components/player/status-bar";
import { Transport } from "@/components/player/transport";
import {
  addToPlaylist,
  changeVolume,
  decreaseVolume,
  getAudioTracks,
  getCurrentTime,
  getDuration,
  getHasVideo,
  getMute,
  getPauseState,
  getPlaylist,
  getStartupFile,
  getSubtitleTracks,
  getVolume,
  increaseVolume,
  isPlayerClosed,
  NEXT_REPEAT_MODE,
  openVideo,
  pickMediaFile,
  pickMediaFiles,
  playNext,
  playPlaylistItem,
  playPrevious,
  removeFromPlaylist,
  seekBackward,
  seekForward,
  seekTo,
  SEEK_STEP_SECONDS,
  setAudioTrack,
  setRepeatMode,
  setShuffleEnabled,
  setSubtitleTrack,
  startPlayer,
  stopVideo,
  toggleMute,
  togglePlayback,
  type EngineStatus,
  type PlaylistItem,
  type RepeatMode,
  type MediaTrack,
} from "@/lib/player";
import { useFullscreen } from "@/lib/fullscreen";
import { cn } from "@/lib/utils";

const PLAYER_POLL_MS = 500;
const PLAYLIST_OPEN_KEY = "lap-player:playlist-open";

function App() {
  const [engine, setEngine] = useState<EngineStatus>({ state: "starting" });
  const [paused, setPaused] = useState<boolean | null>(null);
  const [volume, setVolume] = useState<number | null>(null);
  const [muted, setMuted] = useState<boolean | null>(null);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [playlist, setPlaylist] = useState<PlaylistItem[]>([]);
  const [playlistError, setPlaylistError] = useState<string | null>(null);
  const [audioTracks, setAudioTracks] = useState<MediaTrack[]>([]);
  const [hasVideo, setHasVideo] = useState<boolean | null>(null);
  const [subtitles, setSubtitles] = useState<MediaTrack[]>([]);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [shuffle, setShuffle] = useState(false);
  const picking = useRef(false);
  const startupFileChecked = useRef(false);
  const timeDragging = useRef(false);
  const volumeDragging = useRef(false);
  const [playlistOpen, setPlaylistOpen] = useState(
    () => localStorage.getItem(PLAYLIST_OPEN_KEY) !== "false",
  );
  const [statusBarOpen, setStatusBarOpen] = useState(true);

  useEffect(() => {
    const finishStarting = (next: EngineStatus) =>
      setEngine((current) => (current.state === "starting" ? next : current));

    startPlayer().then(
      () => {
        finishStarting({ state: "ready" });
        openStartupFile();
      },
      (error) => {
        console.error("Failed to start libmpv:", error);
        finishStarting({ state: "error", message: `Couldn't start libmpv: ${error}` });
      },
    );
  }, []);

  useEffect(() => {
    localStorage.setItem(PLAYLIST_OPEN_KEY, String(playlistOpen));
  }, [playlistOpen]);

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
  const { fullscreen, controlsVisible, controlsRef, toggleFullscreen } =
    useFullscreen(canTogglePlayback);
  const canToggleMute = canTogglePlayback && muted !== null;
  const currentIndex = playlist.findIndex((item) => item.current);
  const canPlayPrevious = canTogglePlayback && playlist.length > 0 && (currentIndex !== 0 || repeat === "all");
  const canPlayNext =
    canTogglePlayback &&
    currentIndex >= 0 &&
    (currentIndex < playlist.length - 1 || repeat === "all");
  const canToggleFullscreen = canTogglePlayback || fullscreen;

  useEffect(() => {
    if (!canTogglePlayback) return;

    let active = true;
    let timer: number | undefined;

    async function poll() {
      try {
        const next = await getPauseState();
        if (active) setPaused(next);
      } catch (error) {
        if (active && isPlayerClosed(error)) {
          setPaused(null);
          setEngine({ state: "ready" });
          return;
        }
      }
      const [nextVolume, nextMuted, nextTime, nextDuration, nextPlaylist, nextSubtitles, nextAudioTracks, nextHasVideo] =
        await Promise.all([
        getVolume().catch(() => null),
        getMute().catch(() => null),
        getCurrentTime().catch(() => null),
        getDuration().catch(() => null),
        getPlaylist().catch(() => null),
        getSubtitleTracks().catch(() => null),
        getAudioTracks().catch(() => null),
        getHasVideo().catch(() => null),
      ]);
      if (active) {
        if (!timeDragging.current) setCurrentTime(nextTime);
        setDuration(nextDuration);
        setMuted(nextMuted);
        if (nextPlaylist) setPlaylist(nextPlaylist);
        setSubtitles(nextSubtitles ?? []);
        setAudioTracks(nextAudioTracks ?? []);
        setHasVideo(nextHasVideo);
      }
      if (active && nextVolume !== null && !volumeDragging.current) setVolume(nextVolume);
      if (active) timer = window.setTimeout(poll, PLAYER_POLL_MS);
    }

    poll();
    return () => {
      active = false;
      window.clearTimeout(timer);
      setCurrentTime(null);
      setDuration(null);
      setPlaylist([]);
      setSubtitles([]);
      setAudioTracks([]);
      setHasVideo(null);
      setShuffle(false);
    };
  }, [canTogglePlayback]);

  async function handleOpen(path: string) {
    setEngine({ state: "opening" });
    setPlaylistError(null);
    try {
      await openVideo(path);
      setPaused((current) => current ?? false);
      setEngine({ state: "opened", path });
      return true;
    } catch (error) {
      console.error("Failed to open video:", error);
      setEngine({ state: "error", message: `Couldn't open the video: ${error}` });
      return false;
    }
  }

  async function openStartupFile() {
    if (startupFileChecked.current) return;

    startupFileChecked.current = true;
    try {
      const path = await getStartupFile();
      if (path) await handleOpen(path);
    } catch (error) {
      console.error("Failed to read the startup file:", error);
    }
  }

  async function handlePickFile() {
    if (picking.current) return;

    picking.current = true;
    try {
      const path = await pickMediaFile();
      if (path) await handleOpen(path);
    } catch (error) {
      console.error("Failed to open the file picker:", error);
      if (engine.state !== "opened") {
        setEngine({ state: "error", message: `Couldn't open the file picker: ${error}` });
      }
    } finally {
      picking.current = false;
    }
  }

  async function handleAddFiles() {
    if (picking.current) return;

    picking.current = true;
    setPlaylistError(null);
    try {
      const paths = await pickMediaFiles();
      if (!paths?.length) return;

      const queued = canTogglePlayback ? paths : paths.slice(1);
      if (!canTogglePlayback && !(await handleOpen(paths[0]))) return;

      for (const path of queued) await addToPlaylist(path);
      setPlaylist(await getPlaylist());
    } catch (error) {
      console.error("Failed to add to the playlist:", error);
      setPlaylistError(`Couldn't add to the playlist: ${error}`);
    } finally {
      picking.current = false;
    }
  }

  async function handlePlaylistStep(step: () => Promise<void>) {
    setPlaylistError(null);
    try {
      await step();
      setPlaylist(await getPlaylist());
    } catch (error) {
      console.error("Failed to change the playlist item:", error);
      setPlaylistError(`Couldn't change the video: ${error}`);
    }
  }

  async function handleRemoveItem(id: number) {
    setPlaylistError(null);
    try {
      const next = await removeFromPlaylist(id);
      setPlaylist(next);
      if (next.length === 0) {
        setPaused(null);
        setEngine({ state: "ready" });
      }
    } catch (error) {
      console.error("Failed to remove from the playlist:", error);
      setPlaylistError(`Couldn't remove from the playlist: ${error}`);
    }
  }

  async function handleRepeat() {
    const next = NEXT_REPEAT_MODE[repeat];
    setPlaylistError(null);
    try {
      await setRepeatMode(next);
      setRepeat(next);
    } catch (error) {
      console.error("Failed to change repeat:", error);
      setPlaylistError(`Couldn't change repeat: ${error}`);
    }
  }

  async function handleShuffle() {
    setPlaylistError(null);
    try {
      await setShuffleEnabled(!shuffle);
      setShuffle(!shuffle);
      setPlaylist(await getPlaylist());
    } catch (error) {
      console.error("Failed to change shuffle:", error);
      setPlaylistError(`Couldn't change shuffle: ${error}`);
    }
  }

  const handlePlayNext = () => handlePlaylistStep(playNext);
  const handlePlayItem = (id: number) => handlePlaylistStep(() => playPlaylistItem(id));
  const handlePlayPrevious = () => handlePlaylistStep(playPrevious);

  async function handleTogglePlayback() {
    try {
      await togglePlayback();
      setPaused((current) => !current);
    } catch (error) {
      console.error("Failed to toggle playback:", error);
      setPaused(null);
      setEngine({ state: "error", message: `Couldn't play or pause: ${error}` });
    }
  }

  async function handleVolumeChange(change: () => Promise<void>) {
    try {
      await change();
      setVolume(await getVolume());
    } catch (error) {
      console.error("Failed to change volume:", error);
    }
  }

  async function handleToggleMute() {
    try {
      await toggleMute();
      setMuted(await getMute());
    } catch (error) {
      console.error("Failed to toggle mute:", error);
    }
  }

  async function handleSubtitleChange(id: number | null) {
    try {
      await setSubtitleTrack(id);
      setSubtitles(await getSubtitleTracks());
    } catch (error) {
      console.error("Failed to change the subtitle track:", error);
    }
  }

  async function handleAudioTrackChange(id: number | null) {
    try {
      await setAudioTrack(id);
      setAudioTracks(await getAudioTracks());
    } catch (error) {
      console.error("Failed to change the audio track:", error);
    }
  }

  function handleVolumeSlide(next: number) {
    volumeDragging.current = true;
    setVolume(next);
    changeVolume(next).catch((error) => console.error("Failed to set volume:", error));
  }

  function handleVolumeSlideEnd(next: number) {
    handleVolumeChange(() => changeVolume(next)).finally(() => {
      volumeDragging.current = false;
    });
  }

  async function handleSeek(seek: () => Promise<void>, offset: number) {
    try {
      await seek();
      setCurrentTime((current) =>
        current === null ? null : Math.min(Math.max(current + offset, 0), duration ?? Infinity),
      );
    } catch (error) {
      console.error("Failed to seek:", error);
    }
  }

  function handleSeekSlide(next: number) {
    timeDragging.current = true;
    setCurrentTime(next);
  }

  function handleSeekSlideEnd(next: number) {
    seekTo(next)
      .catch((error) => console.error("Failed to seek:", error))
      .finally(() => {
        timeDragging.current = false;
      });
  }

  const handleSeekForward = () => handleSeek(seekForward, SEEK_STEP_SECONDS);
  const handleSeekBackward = () => handleSeek(seekBackward, -SEEK_STEP_SECONDS);
  const handleVolumeUp = () => handleVolumeChange(increaseVolume);
  const handleVolumeDown = () => handleVolumeChange(decreaseVolume);

  useEffect(() => {
    if (!canTogglePlayback) return;

    function onKeyDown(event: KeyboardEvent) {
      if (![" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "m", "M", "n", "N", "p", "P"].includes(event.key)) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;

      const target = event.target as Element;
      if (target.closest("input:not([type=range]), textarea, [contenteditable], [role=menu]")) return;

      event.preventDefault();
      event.stopPropagation();
      if (event.key === "ArrowUp") handleVolumeUp();
      else if (event.key === "ArrowDown") handleVolumeDown();
      else if (event.key === "ArrowRight") handleSeekForward();
      else if (event.key === "ArrowLeft") handleSeekBackward();
      else if (event.repeat) return;
      else if (event.key === " ") handleTogglePlayback();
      else if (event.key.toLowerCase() === "n") {
        if (canPlayNext) handlePlayNext();
      } else if (event.key.toLowerCase() === "p") {
        if (canPlayPrevious) handlePlayPrevious();
      } else if (canToggleMute) handleToggleMute();
    }

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [canTogglePlayback, canToggleMute, canPlayNext, canPlayPrevious, duration]);

  async function handleStop() {
    try {
      await stopVideo();
      setPaused(null);
      setEngine({ state: "ready" });
    } catch (error) {
      console.error("Failed to stop video:", error);
      setPaused(null);
      setEngine({ state: "error", message: `Couldn't stop the video: ${error}` });
    }
  }

  return (
    <div
      className={cn(
        "relative flex h-screen flex-col overflow-hidden select-none",
        !controlsVisible && "cursor-none",
      )}
    >
      {!fullscreen && (
        <AppMenubar
          canToggleFullscreen={canToggleFullscreen}
          onToggleFullscreen={toggleFullscreen}
          canOpen={engine.state !== "opening"}
          onOpen={handlePickFile}
          canPlayPrevious={canPlayPrevious}
          onPlayPrevious={handlePlayPrevious}
          canPlayNext={canPlayNext}
          onPlayNext={handlePlayNext}
          canSeek={duration !== null}
          onSeekForward={handleSeekForward}
          onSeekBackward={handleSeekBackward}
          canChangeVolume={engine.state === "opened"}
          onVolumeUp={handleVolumeUp}
          onVolumeDown={handleVolumeDown}
          muted={muted}
          canToggleMute={canToggleMute}
          onToggleMute={handleToggleMute}
          canStop={engine.state === "opened"}
          onStop={handleStop}
          paused={paused}
          canTogglePlayback={canTogglePlayback}
          onTogglePlayback={handleTogglePlayback}
          audioTracks={audioTracks}
          onAudioTrackChange={handleAudioTrackChange}
          subtitles={subtitles}
          onSubtitleChange={handleSubtitleChange}
          playlistOpen={playlistOpen}
          onPlaylistOpenChange={setPlaylistOpen}
          statusBarOpen={statusBarOpen}
          onStatusBarOpenChange={setStatusBarOpen}
        />
      )}

      <main className="relative flex min-h-0 flex-1">
        <Stage
          engine={engine}
          audioOnly={hasVideo === false && audioTracks.length > 0}
          onOpen={handlePickFile}
          onToggleFullscreen={fullscreen ? undefined : toggleFullscreen}
        />
        {playlistOpen && !fullscreen && (
          <PlaylistPanel
            items={playlist}
            error={playlistError}
            canAdd={engine.state !== "starting" && engine.state !== "opening"}
            onAdd={handleAddFiles}
            onPlay={handlePlayItem}
            onRemove={handleRemoveItem}
            onClose={() => setPlaylistOpen(false)}
          />
        )}
      </main>

      <div
        ref={controlsRef}
        className={cn(
          "shrink-0",
          fullscreen && "absolute inset-x-4 bottom-8 z-10 mx-auto max-w-2xl transition-opacity duration-200",
          !controlsVisible && "pointer-events-none opacity-0",
        )}
      >
        <Transport
          currentTime={currentTime}
          duration={duration}
          canPlayPrevious={canPlayPrevious}
          onPlayPrevious={handlePlayPrevious}
          canPlayNext={canPlayNext}
          onPlayNext={handlePlayNext}
          repeat={repeat}
          canRepeat={engine.state !== "starting"}
          onRepeat={handleRepeat}
          shuffle={shuffle}
          canShuffle={canTogglePlayback && (playlist.length > 1 || shuffle)}
          onShuffle={handleShuffle}
          onSeekSlide={handleSeekSlide}
          onSeekSlideEnd={handleSeekSlideEnd}
          onSeekForward={handleSeekForward}
          onSeekBackward={handleSeekBackward}
          volume={volume}
          canChangeVolume={engine.state === "opened"}
          onVolumeSlide={handleVolumeSlide}
          onVolumeSlideEnd={handleVolumeSlideEnd}
          muted={muted}
          canToggleMute={canToggleMute}
          onToggleMute={handleToggleMute}
          canStop={engine.state === "opened"}
          onStop={handleStop}
          paused={paused}
          canTogglePlayback={canTogglePlayback}
          onTogglePlayback={handleTogglePlayback}
          audioTracks={audioTracks}
          onAudioTrackChange={handleAudioTrackChange}
          subtitles={subtitles}
          onSubtitleChange={handleSubtitleChange}
          fullscreen={fullscreen}
          canToggleFullscreen={canToggleFullscreen}
          onToggleFullscreen={toggleFullscreen}
          playlistOpen={playlistOpen}
          onPlaylistToggle={() => setPlaylistOpen((open) => !open)}
        />
      </div>
      {statusBarOpen && !fullscreen && <StatusBar engine={engine} />}
    </div>
  );
}

export default App;
