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

const OPEN_ATTEMPTS = 15;
const RETRY_DELAY_MS = 200;

export const startPlayer = () => invoke<void>("start_libmpv_player");

export const togglePlayback = () => invoke<boolean>("toggle_playback");

export const getPauseState = () => invoke<boolean>("get_pause_state");

export const getVolume = () => invoke<number>("get_volume");

export const changeVolume = (volume: number) => invoke<void>("set_volume", { volume });

export const increaseVolume = () => invoke<void>("increase_volume");

export const decreaseVolume = () => invoke<void>("decrease_volume");

export const getCurrentTime = () => invoke<number>("get_current_time");

export const getDuration = () => invoke<number>("get_duration");

export const seekTo = (seconds: number) => invoke<void>("seek_to", { seconds });

export const seekForward = () => invoke<void>("seek_forward");

export const seekBackward = () => invoke<void>("seek_backward");

export const stopVideo = () => invoke<void>("stop_video");

export const isPlayerClosed = (error: unknown) => String(error).includes("not running");

export async function openVideo(path: string) {
  await startPlayer();

  for (let attempt = 1; ; attempt++) {
    try {
      return await invoke<void>("open_video", { path });
    } catch (error) {
      if (attempt === OPEN_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}
