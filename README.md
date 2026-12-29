<img src="public/icon.svg" alt="" width="96">

# LapPlayer

A desktop media player that uses [mpv](https://mpv.io/) for playback, built with [Tauri 2](https://tauri.app/), Rust, React and TypeScript.

The interface is inspired by [VLC](https://www.videolan.org/vlc/).

| Player | Subtitles |
| --- | --- |
| ![LapPlayer playing a video](docs/player.png) | ![Choosing a subtitle track](docs/subtitles.png) |

> **Status:** early release, Linux only (64-bit Intel/AMD).

## Install

Download the file for your system from the [releases page](https://github.com/atsed27/lap-player/releases), or use the terminal.

**Fedora**

```sh
sudo dnf install https://github.com/atsed27/lap-player/releases/download/v0.1.0/lap-player-0.1.0-1.x86_64.rpm
```

**Ubuntu 24.04+, Debian 13+, Mint 22+**

```sh
curl -LO https://github.com/atsed27/lap-player/releases/download/v0.1.0/lap-player_0.1.0_amd64.deb
sudo apt install ./lap-player_0.1.0_amd64.deb
```

**Other Linux systems (AppImage)**

```sh
curl -L -o LapPlayer.AppImage https://github.com/atsed27/lap-player/releases/download/v0.1.0/lap-player_0.1.0_amd64.AppImage
chmod +x LapPlayer.AppImage
./LapPlayer.AppImage
```

## Why I built it

This is a learning project. The first version started mpv as a separate process and sent it JSON commands over a Unix socket, to learn how things work underneath. The app now uses mpv as a library through the [`libmpv2`](https://crates.io/crates/libmpv2) crate, and I'm using it to learn about:

- **Using a C library from Rust:** creating an mpv player inside the app and reading and setting its properties
- **Video rendering:** drawing mpv's frames with OpenGL in a GTK widget, with the web UI on top
- **Shared state in Rust:** keeping one player behind a `Mutex` that all Tauri commands use

## Features

Working now:

- Plays video inside the app window
- File picker for video and audio files
- Play, pause and stop
- Playlist with previous, next, repeat and shuffle
- Subtitle and audio track selection for tracks inside the video
- Remembers the last position in each video
- Seek bar with elapsed time and duration, and 10-second jumps
- Volume slider, from 0 to 130%, and mute
- Fullscreen with a small floating control bar that hides when the mouse is still
- Opens files from the file manager
- Dark, VLC-style layout with a menu bar, playlist panel, playback controls and status bar

### Shortcuts

These work while the LapPlayer window is focused. All except `Ctrl+L` need an open video.

| Input | Action |
| --- | --- |
| `Space` | Play or pause |
| `←` / `→` | Jump back or forward 10 seconds |
| `↑` / `↓` | Volume up or down |
| `M` | Mute or unmute |
| `N` / `P` | Next or previous in the playlist |
| `F` or double-click the video | Enter or leave fullscreen |
| `Esc` | Leave fullscreen |
| `Ctrl+L` | Show or hide the playlist panel |

## Roadmap

- [ ] Playback speed
- [ ] Download subtitles from the internet
- [ ] Get updates from mpv as events instead of asking every 500 ms
- [ ] Windows support

## How it works

```
React UI  --Tauri command-->  Rust backend  --libmpv2-->  mpv
                                                           |
GTK GLArea behind the web UI  <--------OpenGL frames-------+
```

1. At startup, the backend places a GTK `GLArea` behind the transparent web view. It creates one mpv player, keeps it in the shared app state and connects it to the `GLArea`.
2. **Open Video** shows the system file picker, then calls `open_libmpv_video`, which sends mpv a `loadfile` command.
3. When mpv has a new frame, the `GLArea` redraws and mpv renders into it with OpenGL.
4. The controls call Tauri commands such as `toggle_playback`, `seek_video` and `set_volume`, which use the shared player.
5. While a video is open, the UI asks for the playback state, playlist and tracks every 500 ms.

The video area uses GTK, so only Linux is supported at the moment.

## Requirements

- Linux
- libmpv with its development files: `mpv-devel` on Fedora, `libmpv-dev` on Debian and Ubuntu
- [Rust](https://www.rust-lang.org/tools/install) 1.94 or newer
- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- [pnpm](https://pnpm.io/installation)
- The [Tauri system dependencies](https://tauri.app/start/prerequisites/) for Linux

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
src/App.tsx                           Main window and app state
src/components/player/                Player UI (menu bar, stage, controls, playlist)
src/components/ui/                    shadcn/ui components
src/lib/player.ts                     Calls from the UI to the Rust backend
src/lib/fullscreen.ts                 Fullscreen and hiding the controls
src-tauri/src/lib.rs                  Tauri setup, shared state and video area
src-tauri/src/commands/               Tauri commands
src-tauri/src/player/                 The mpv player, playlist, subtitles and audio tracks
src-tauri/src/player/native_video.rs  Drawing video with GTK and OpenGL
```
