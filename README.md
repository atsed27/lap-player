# LapPlayer

A desktop media player that uses [mpv](https://mpv.io/) for playback, built with [Tauri 2](https://tauri.app/), Rust, React and TypeScript.

> **Status:** early development. The app can't play media yet. Current work is on launching mpv from the Rust backend.

## How it works

The React frontend calls Tauri commands in the Rust backend. The backend starts mpv as a separate, idle process with an [IPC](https://mpv.io/manual/stable/#json-ipc) socket at `/tmp/lap-player-mpv.sock`, which is intended for controlling playback.

The socket path is Unix-style, so Windows isn't supported at the moment.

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

## Build

```sh
pnpm tauri build
```

Bundles are written to `src-tauri/target/release/bundle/`.

## Project structure

```
src/                     React frontend
src-tauri/src/lib.rs     Tauri commands and app setup
src-tauri/src/player/    mpv process management
src-tauri/tauri.conf.json
```
