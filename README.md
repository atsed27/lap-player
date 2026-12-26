# LapPlayer

A desktop media player that uses [mpv](https://mpv.io/) for playback, built with [Tauri 2](https://tauri.app/), Rust, React and TypeScript.

The interface is inspired by [VLC](https://www.videolan.org/vlc/).

> **Status:** early development. Basic playback works, but the video paths are still hardcoded and the video opens in mpv's own window.

## Why it works this way

This is a learning project. For now I run mpv and talk to it by hand, without a player library, to learn how things work underneath:

- **Child processes:** starting mpv from Rust, checking if it is still running, stopping it and waiting for it to exit
- **Unix domain sockets:** connecting to another process and exchanging data with it
- **IPC:** sending JSON commands to mpv and reading its replies
- **Shared state in Rust:** keeping one player behind a `Mutex` that all Tauri commands use

Later I plan to replace this with the [`libmpv2`](https://crates.io/crates/libmpv2) crate, which uses mpv as a library inside the app. The goal is to play video in the app window instead of a separate one.

## Features

Working now:

- Starts mpv in the background when the app loads, starts it again if it was closed, and shuts it down when the app exits
- Opens a video in the mpv window
- Play, pause and stop
- Seek bar with elapsed time and duration, and 10-second jumps
- Volume slider, from 0 to 130%
- VLC-style layout with a menu bar, playlist panel, playback controls and status bar
- Light, dark and system themes

### Keyboard shortcuts

These work while the LapPlayer window is focused. All except `Ctrl+L` need an open video.

| Key | Action |
| --- | --- |
| `Space` | Play or pause |
| `←` / `→` | Jump back or forward 10 seconds |
| `↑` / `↓` | Volume up or down |
| `Ctrl+L` | Show or hide the playlist panel |

## Roadmap

- [ ] File picker and playlist
- [ ] Mute, fullscreen, repeat and shuffle
- [ ] Get updates from mpv as events instead of asking every 500 ms
- [ ] Remember the last position in each video
- [ ] Move to `libmpv2` and play video inside the app window

## How it works

```
React UI  --Tauri command-->  Rust backend  --JSON over Unix socket-->  mpv
```

1. When the app loads, the frontend calls `start_player`. The backend starts mpv as a separate, idle child process and keeps it in the shared app state, so the app starts only one at a time.
2. mpv listens for [JSON IPC](https://mpv.io/manual/stable/#json-ipc) commands on `/tmp/lap-player-mpv.sock`.
3. **Open Video** calls `open_video`, which sends mpv a `loadfile` command. mpv plays the video in its own window.
4. The other controls work the same way: each one connects to the socket and sends a command such as `seek` or `set_property`.
5. While a video is open, the UI asks for the pause state, volume, time and duration every 500 ms.
6. When the app exits, the backend sends mpv `quit` and waits for the process to end. If the command can't be sent, it kills the process.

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

There is no file picker yet. To try a video, set `FIRST_VIDEO_PATH` in `src/App.tsx` to a file on your computer. After you press Stop, **Open Video** opens `SECOND_VIDEO_PATH` instead.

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
