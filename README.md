# LapPlayer

A desktop media player that uses [mpv](https://mpv.io/) for playback, built with [Tauri 2](https://tauri.app/), Rust, React and TypeScript.

The interface is inspired by [VLC](https://www.videolan.org/vlc/).

> **Status:** early development. The app can start mpv and open a video, but the video path is still hardcoded and most playback controls aren't connected yet.

## Features

Working now:

- Starts mpv in the background when the app loads
- Opens a video in the mpv window
- VLC-style layout with a menu bar, playlist panel, playback controls and status bar
- Light, dark and system themes
- `Ctrl+L` to show or hide the playlist panel

## Roadmap

- [ ] Restart mpv if its window was closed, and shut it down when the app exits
- [ ] Keep one IPC connection open instead of connecting for every command
- [ ] Play/pause, stop, seek and volume
- [ ] Show the time, duration and pause state reported by mpv
- [ ] File picker and playlist
- [ ] Remember the last position in each video

## How it works

```
React UI  --Tauri command-->  Rust backend  --JSON over Unix socket-->  mpv
```

1. When the app loads, the frontend calls `start_player`. The backend starts mpv as a separate, idle process and keeps it in the shared app state, so only one is started.
2. mpv listens for [JSON IPC](https://mpv.io/manual/stable/#json-ipc) commands on `/tmp/lap-player-mpv.sock`.
3. **Open Video** calls `open_video`, which sends mpv a `loadfile` command. mpv plays the video in its own window.

The backend uses Unix sockets, so Windows isn't supported at the moment.

## Requirements

- [mpv](https://mpv.io/installation/), available on your `PATH`
- [Rust](https://www.rust-lang.org/tools/install) 1.85 or newer
- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- [pnpm](https://pnpm.io/installation)
- The [Tauri system dependencies](https://tauri.app/start/prerequisites/) for your OS

## Development

```sh
pnpm install
pnpm tauri dev
```

There is no file picker yet. To try a video, set `VIDEO_PATH` in `src/App.tsx` to a file on your computer.

## Build

```sh
pnpm tauri build
```

Bundles are written to `src-tauri/target/release/bundle/`.

## Project structure

```
src/App.tsx                     Main window and app state
src/components/player/          Player UI (menu bar, stage, controls, playlist)
src/components/ui/              shadcn/ui components
src/lib/player.ts               Calls from the UI to the Rust backend
src-tauri/src/lib.rs            Tauri setup and shared state
src-tauri/src/commands/         Tauri commands
src-tauri/src/player/process.rs Starting and stopping mpv
src-tauri/src/player/ipc.rs     Sending commands to mpv
```
