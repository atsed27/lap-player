import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

const VIDEO_EXTENSIONS = [
  "mp4", "mkv", "webm", "avi", "mov", "m4v", "mpg", "mpeg", "ts", "m2ts", "wmv", "flv", "ogv", "3gp",
];

const AUDIO_EXTENSIONS = ["mp3", "flac", "wav", "ogg", "opus", "m4a", "aac", "wma"];

const withUpperCase = (extensions: string[]) => [
  ...extensions,
  ...extensions.map((extension) => extension.toUpperCase()),
];

const MEDIA_FILTERS = [
  { name: "Media files", extensions: withUpperCase([...VIDEO_EXTENSIONS, ...AUDIO_EXTENSIONS]) },
  { name: "All files", extensions: ["*"] },
];

export const pickMediaFile = () =>
  open({ title: "Open File", multiple: false, directory: false, filters: MEDIA_FILTERS });

export const pickMediaFiles = () =>
  open({ title: "Add to Playlist", multiple: true, directory: false, filters: MEDIA_FILTERS });

export type PlaylistItem = {
  id: number;
  filename: string;
  title?: string;
  current?: boolean;
  playing?: boolean;
};

export const getPlaylist = () => invoke<PlaylistItem[]>("get_libmpv_playlist");

export const addToPlaylist = (path: string) => invoke<void>("add_libmpv_to_playlist", { path });

export async function playPlaylistItem(id: number) {
  const index = (await getPlaylist()).findIndex((item) => item.id === id);
  if (index >= 0) await invoke<void>("play_playlist_item", { index });
}

export async function removeFromPlaylist(id: number) {
  const index = (await getPlaylist()).findIndex((item) => item.id === id);
  if (index >= 0) await invoke<void>("remove_from_playlist", { index });
  return getPlaylist();
}

export type RepeatMode = "off" | "all" | "one";

export const NEXT_REPEAT_MODE: Record<RepeatMode, RepeatMode> = {
  off: "all",
  all: "one",
  one: "off",
};

export const setRepeatMode = (mode: RepeatMode) => invoke<void>("set_playlist_repeat", { mode });

export const setShuffleEnabled = (enabled: boolean) =>
  invoke<void>("set_playlist_shuffle", { enabled });

export const playNext = () => invoke<void>("play_next");

export const playPrevious = () => invoke<void>("play_previous");

export type MediaTrack = {
  id: number;
  title?: string;
  lang?: string;
  selected?: boolean;
  "demux-channel-count"?: number;
};

export const getSubtitleTracks = () => invoke<MediaTrack[]>("get_libmpv_subtitle_tracks");

export const setSubtitleTrack = (id: number | null) =>
  invoke<void>("set_libmpv_subtitle_track", { id });

export const getAudioTracks = () => invoke<MediaTrack[]>("get_libmpv_audio_tracks");

export const setAudioTrack = (id: number | null) => invoke<void>("set_libmpv_audio_track", { id });

export const getHasVideo = () => invoke<boolean>("get_libmpv_has_video");

const LANGUAGE_NAMES = new Intl.DisplayNames(["en"], { type: "language" });

function languageName(code: string) {
  try {
    return LANGUAGE_NAMES.of(code) ?? code;
  } catch {
    return code;
  }
}

export function trackLabel({ id, title, lang }: MediaTrack) {
  const language = lang && lang !== "und" ? languageName(lang) : undefined;
  if (title && language && !title.toLowerCase().includes(language.toLowerCase())) {
    return `${title} [${language}]`;
  }
  return title || language || `Track ${id}`;
}

const CHANNEL_LAYOUTS: Record<number, string | undefined> = {
  1: "Mono",
  2: "Stereo",
  6: "5.1",
  8: "7.1",
};

export function audioTrackLabel(track: MediaTrack) {
  const channels = track["demux-channel-count"];
  if (!channels) return trackLabel(track);
  return `${trackLabel(track)} · ${CHANNEL_LAYOUTS[channels] ?? `${channels} channels`}`;
}

export const fileName = (path: string) => path.split("/").pop() || path;

export type EngineStatus =
  | { state: "starting" }
  | { state: "ready" }
  | { state: "opening" }
  | { state: "opened"; path: string }
  | { state: "error"; message: string };

export const playbackLabel = (paused: boolean | null) =>
  paused === null ? "Play / Pause" : paused ? "Play" : "Pause";

export const SEEK_STEP_SECONDS = 10;

export const MAX_VOLUME = 130;

const VOLUME_STEP = 5;

export function formatTime(seconds: number | null, showHours: boolean) {
  if (seconds === null) return "--:--";

  const total = Math.max(0, Math.floor(seconds));
  const pad = (value: number) => String(value).padStart(2, "0");
  const minutes = Math.floor(total / 60);
  const rest = pad(total % 60);

  return showHours
    ? `${Math.floor(minutes / 60)}:${pad(minutes % 60)}:${rest}`
    : `${pad(minutes)}:${rest}`;
}

export const startPlayer = () => invoke<void>("start_libmpv_player");

export const getStartupFile = () => invoke<string | null>("get_startup_file");

export const togglePlayback = () => invoke<void>("toggle_playback");

export const getPauseState = () => invoke<boolean>("get_pause_state");

export const getVolume = () => invoke<number>("get_volume");

export const changeVolume = (volume: number) => invoke<void>("set_volume", { volume });

export const getMute = () => invoke<boolean>("get_mute");

export const toggleMute = () => invoke<void>("toggle_mute");

export const muteLabel = (muted: boolean | null) => (muted ? "Unmute" : "Mute");

async function stepVolume(step: number) {
  const volume = await getVolume();
  await changeVolume(Math.min(Math.max(volume + step, 0), MAX_VOLUME));
}

export const increaseVolume = () => stepVolume(VOLUME_STEP);

export const decreaseVolume = () => stepVolume(-VOLUME_STEP);

export const getCurrentTime = () => invoke<number>("get_current_time");

export const getDuration = () => invoke<number>("get_duration");

const SEEK_SETTLE_MS = 500;

let seekTarget: number | null = null;
let seekSettleTimer: number | undefined;

const seekVideo = (position: number) => invoke<void>("seek_video", { position });

export function seekTo(seconds: number) {
  window.clearTimeout(seekSettleTimer);
  seekTarget = null;
  return seekVideo(Math.max(seconds, 0));
}

async function stepSeek(step: number) {
  if (seekTarget === null) {
    const time = await getCurrentTime();
    seekTarget ??= time;
  }
  seekTarget = Math.max(seekTarget + step, 0);

  window.clearTimeout(seekSettleTimer);
  seekSettleTimer = window.setTimeout(() => {
    seekTarget = null;
  }, SEEK_SETTLE_MS);

  await seekVideo(seekTarget);
}

export const seekForward = () => stepSeek(SEEK_STEP_SECONDS);

export const seekBackward = () => stepSeek(-SEEK_STEP_SECONDS);

export const stopVideo = () => invoke<void>("stop_video");

export const isPlayerClosed = (error: unknown) => String(error).includes("not running");

export const openVideo = (path: string) => invoke<void>("open_libmpv_video", { path });
