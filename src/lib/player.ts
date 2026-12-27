import { invoke } from "@tauri-apps/api/core";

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

export const togglePlayback = () => invoke<void>("toggle_playback");

export const getPauseState = () => invoke<boolean>("get_pause_state");

export const getVolume = () => invoke<number>("get_volume");

export const changeVolume = (volume: number) => invoke<void>("set_volume", { volume });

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
