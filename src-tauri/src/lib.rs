pub mod commands;
pub mod player;

use std::sync::Mutex;
use tauri::Manager;

pub use commands::{
    add_libmpv_to_playlist, get_current_time, get_duration, get_libmpv_audio_tracks,
    get_libmpv_has_video, get_libmpv_playlist, get_libmpv_subtitle_tracks, get_mute,
    get_pause_state, get_startup_file, get_volume, open_libmpv_video, play_next,
    play_playlist_item, play_previous, remove_from_playlist, seek_video, set_libmpv_audio_track,
    set_libmpv_subtitle_track, set_playlist_repeat, set_playlist_shuffle, set_volume,
    start_libmpv_player, stop_video, toggle_mute, toggle_playback,
};

pub struct LibMpvState {
    pub player: Mutex<Option<player::libmpv::LibMpvPlayer>>,
}

#[cfg(target_os = "linux")]
fn attach_native_video(window: &tauri::WebviewWindow) -> Result<(), Box<dyn std::error::Error>> {
    use gtk::prelude::*;

    let default_vbox = window.default_vbox()?;

    let webview = default_vbox
        .children()
        .into_iter()
        .next()
        .ok_or("Tauri WebView widget not found")?;

    let native_video = {
        let app = window.app_handle().clone();
        player::native_video::NativeVideo::new(move || {
            let state = app.state::<LibMpvState>();
            let mut player = state.player.lock().map_err(|e| e.to_string())?;

            if player.is_none() {
                *player = Some(player::libmpv::LibMpvPlayer::new().map_err(|e| e.to_string())?);
            }

            player
                .as_mut()
                .ok_or("Player is not running")?
                .create_render_context()
                .map_err(|e| e.to_string())
        })
    };

    default_vbox.remove(&webview);

    native_video.overlay.add_overlay(&webview);

    default_vbox.pack_start(&native_video.overlay, true, true, 0);
    native_video.overlay.show_all();

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(LibMpvState {
            player: Mutex::new(None),
        })
        .setup(|app| {
            #[cfg(target_os = "linux")]
            {
                let window = app
                    .get_webview_window("main")
                    .ok_or("Main window not found")?;

                attach_native_video(&window)?;
            }

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { .. } = event {
                let state = window.state::<LibMpvState>();
                if let Ok(player) = state.player.lock() {
                    if let Some(player) = player.as_ref() {
                        player.save_position();
                    }
                };
            }
        })
        .invoke_handler(tauri::generate_handler![
            start_libmpv_player,
            open_libmpv_video,
            toggle_playback,
            get_pause_state,
            get_current_time,
            get_duration,
            get_volume,
            set_volume,
            seek_video,
            get_startup_file,
            stop_video,
            toggle_mute,
            get_mute,
            get_libmpv_playlist,
            add_libmpv_to_playlist,
            play_previous,
            play_next,
            remove_from_playlist,
            play_playlist_item,
            set_playlist_repeat,
            set_playlist_shuffle,
            get_libmpv_subtitle_tracks,
            set_libmpv_subtitle_track,
            set_libmpv_audio_track,
            get_libmpv_audio_tracks,
            get_libmpv_has_video
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
