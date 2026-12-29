use tauri::State;

use crate::LibMpvState;

#[tauri::command]
pub fn get_libmpv_audio_tracks(state: State<'_, LibMpvState>) -> Result<serde_json::Value, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.get_audio_tracks().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_libmpv_audio_track(
    state: State<'_, LibMpvState>,
    id: Option<i64>,
) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.set_audio_track(id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_libmpv_has_video(state: State<'_, LibMpvState>) -> Result<bool, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.has_video().map_err(|e| e.to_string())
}
