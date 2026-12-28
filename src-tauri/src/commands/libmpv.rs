use crate::{LibMpvState, player::libmpv::LibMpvPlayer};
use tauri::State;

#[tauri::command]
pub fn start_libmpv_player(state: State<'_, LibMpvState>) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|e| e.to_string())?;

    if player.is_none() {
        *player =
            Some(LibMpvPlayer::new().map_err(|err: Box<dyn std::error::Error>| err.to_string())?);
    }
    Ok(())
}

#[tauri::command]
pub fn open_libmpv_video(state: State<'_, LibMpvState>, path: String) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|e| e.to_string())?;

    if player.is_none() {
        *player =
            Some(LibMpvPlayer::new().map_err(|err: Box<dyn std::error::Error>| err.to_string())?);
    }
    player
        .as_ref()
        .unwrap()
        .open_video(&path)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn toggle_playback(state: State<'_, LibMpvState>) -> Result<(), String> {
    let player = state.player.lock().map_err(|err| err.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.toggle_libmpv_playback().map_err(|e| e.to_string())
}
#[tauri::command]
pub fn get_pause_state(state: State<'_, LibMpvState>) -> Result<bool, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;

    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.get_pause_state().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_current_time(state: State<'_, LibMpvState>) -> Result<f64, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.get_current_time().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_duration(state: State<'_, LibMpvState>) -> Result<f64, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.get_duration().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_volume(state: State<'_, LibMpvState>) -> Result<f64, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.get_volume().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_volume(state: State<'_, LibMpvState>, volume: f64) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.set_volume(volume).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn seek_video(state: State<'_, LibMpvState>, position: f64) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.seek(position).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_startup_file() -> Option<String> {
    std::env::args_os()
        .nth(1)
        .and_then(|path| path.into_string().ok())
}

#[tauri::command]
pub fn stop_video(state: State<'_, LibMpvState>) -> Result<(), String> {
    let get_player_mutex = state.player.lock().map_err(|err| err.to_string())?;
    let player = get_player_mutex
        .as_ref()
        .ok_or("Player is not initialized")?;
    player.stop().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn get_mute(state: State<'_, LibMpvState>) -> Result<bool, String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.get_mute().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn toggle_mute(state: State<'_, LibMpvState>) -> Result<(), String> {
    let player = state.player.lock().map_err(|e| e.to_string())?;
    let player = player.as_ref().ok_or("Player is not initialized")?;

    player.toggle_mute().map_err(|e| e.to_string())
}
