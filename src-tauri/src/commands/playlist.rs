use tauri::State;

use crate::LibMpvState;

#[tauri::command]
pub fn get_libmpv_playlist(state: State<'_, LibMpvState>) -> Result<serde_json::Value, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.get_playlist().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn add_libmpv_to_playlist(state: State<'_, LibMpvState>, path: String) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.add_to_playlist(&path).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn play_next(state: State<'_, LibMpvState>) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.play_next().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn play_previous(state: State<'_, LibMpvState>) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.play_previous().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn remove_from_playlist(state: State<'_, LibMpvState>, index: usize) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player
        .remove_from_playlist(index)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn play_playlist_item(state: State<'_, LibMpvState>, index: i64) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.play_playlist_item(index).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_playlist_repeat(state: State<'_, LibMpvState>, mode: String) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.set_repeat(&mode).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_playlist_shuffle(state: State<'_, LibMpvState>, enabled: bool) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.set_shuffle(enabled).map_err(|e| e.to_string())
}
