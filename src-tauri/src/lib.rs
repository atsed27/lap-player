pub mod commands;
pub mod player;
pub use commands::{open_video, start_player, toggle_playback};
use std::sync::Mutex;

pub struct AppState {
    pub player: Mutex<Option<player::MpvPlayer>>,
}
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            player: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            start_player,
            open_video,
            toggle_playback
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
