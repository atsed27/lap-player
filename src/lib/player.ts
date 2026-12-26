import { invoke } from "@tauri-apps/api/core";

export type EngineStatus =
  | { state: "starting" }
  | { state: "ready" }
  | { state: "opening" }
  | { state: "opened"; path: string }
  | { state: "error"; message: string };

export const playbackLabel = (paused: boolean | null) =>
  paused === null ? "Play / Pause" : paused ? "Play" : "Pause";

const OPEN_ATTEMPTS = 15;
const RETRY_DELAY_MS = 200;

// Every call into the Rust backend goes through this file.
// Safe to call more than once: the backend keeps a single mpv process.
export const startPlayer = () => invoke<void>("start_player");

// Resolves to whether mpv is now paused, or null if the command returns nothing.
export const togglePlayback = () => invoke<boolean | null>("toggle_playback");

export async function openVideo(path: string) {
  // Fails right away if mpv can't be launched at all.
  await startPlayer();

  // A freshly started mpv needs a moment before its IPC socket accepts connections.
  for (let attempt = 1; ; attempt++) {
    try {
      return await invoke<void>("open_video", { path });
    } catch (error) {
      if (attempt === OPEN_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}
