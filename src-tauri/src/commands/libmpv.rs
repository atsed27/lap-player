use crate::{LibMpvState, player::libmpv::LibMpvPlayer};
use tauri::State;

#[tauri::command]
pub fn start_libmpv_player(state: State<'_, LibMpvState>) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|e| e.to_string())?;

    if player.is_none() {
        *player = Some(crate::player::libmpv::LibMpvPlayer::new().map_err(|err| err.to_string())?);
    }
    Ok(())
}

#[tauri::command]
pub fn open_libmpv_video(state: State<'_, LibMpvState>, path: String) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|e| e.to_string())?;

    if player.is_none() {
        *player = Some(LibMpvPlayer::new().map_err(|e| e.to_string())?);
    }
    player
        .as_ref()
        .unwrap()
        .open_video(&path)
        .map_err(|e| e.to_string())
}
