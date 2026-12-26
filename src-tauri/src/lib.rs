pub mod commands;
pub mod player;
pub use commands::{
    decrease_volume, get_current_time, get_duration, get_pause_state, get_volume, increase_volume,
    open_video, seek_backward, seek_forward, seek_to, set_volume, start_player, stop_video,
    toggle_playback,
};
use std::sync::Mutex;
use tauri::{Manager, RunEvent};

pub struct AppState {
    pub player: Mutex<Option<player::MpvPlayer>>,
}
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            player: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            start_player,
            open_video,
            toggle_playback,
            get_pause_state,
            stop_video,
            get_volume,
            increase_volume,
            decrease_volume,
            set_volume,
            get_duration,
            get_current_time,
            seek_backward,
            seek_forward,
            seek_to
        ])
        .build(tauri::generate_context!())
        .expect("error while running tauri application");

    app.run(|app_handle, events| {
        if let RunEvent::Exit = events {
            let state = app_handle.state::<AppState>();

            match state.player.lock() {
                Ok(mut player) => {
                    if let Some(mpv) = player.as_mut() {
                        if let Err(error) = mpv.shutdown() {
                            eprintln!("Failed to shut down MPV: {error}");
                        }
                    }
                }
                Err(error) => {
                    eprintln!("Failed to access player state: {error}");
                }
            }
        }
    })
}
