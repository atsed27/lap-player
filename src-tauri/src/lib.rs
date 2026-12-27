pub mod commands;
pub mod player;

use std::sync::Mutex;

pub use commands::{open_libmpv_video, start_libmpv_player};

// pub struct AppState {
//     pub player: Mutex<Option<player::libmpv::LibMpvPlayer>>,
// }
pub struct LibMpvState {
    pub player: Mutex<Option<player::libmpv::LibMpvPlayer>>,
}
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(LibMpvState {
            player: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            start_libmpv_player,
            open_libmpv_video
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
