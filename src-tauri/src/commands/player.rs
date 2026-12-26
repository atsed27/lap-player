use crate::AppState;
use crate::player::MpvPlayer;
use tauri::State;

fn ensure_player_started(state: &AppState) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    println!("player{:?}", player);
    // if player.is_some() {
    //     return Ok(());
    // }
    if let Some(mpv) = player.as_mut() {
        if mpv.is_running().map_err(|err| err.to_string())? {
            return Ok(());
        }
    }
    *player = Some(MpvPlayer::start().map_err(|err| err.to_string())?);

    Ok(())
}

#[tauri::command]
pub fn start_player(state: State<'_, AppState>) -> Result<(), String> {
    ensure_player_started(state.inner())
}

#[tauri::command]
pub fn open_video(state: State<'_, AppState>, path: String) -> Result<(), String> {
    ensure_player_started(state.inner())?;

    let player = state.player.lock().map_err(|err| err.to_string())?;

    let mpv = player.as_ref().ok_or("Player is not running")?;

    mpv.open_video(&path).map_err(|err| err.to_string())?;

    Ok(())
}

#[tauri::command]
pub fn toggle_playback(state: State<'_, AppState>) -> Result<bool, String> {
    //ensure_player_started(state.inner())?;
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    //    let mpv = player.as_mut().as_ref().ok_or("Player is not running")?;
    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }
    mpv.toggle_playback().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn get_pause_state(state: State<'_, AppState>) -> Result<bool, String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    let mpv = player.as_mut().ok_or("Player is not running")?;
    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("Mvp process is not running".to_string());
    }
    mpv.get_pause_state().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn stop_video(state: State<'_, AppState>) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;

    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }

    mpv.stop_video().map_err(|err| err.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn get_volume(state: State<'_, AppState>) -> Result<f64, String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;

    let mpv = player.as_mut().ok_or("Player is not running")?;
    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }
    mpv.get_volume().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn increase_volume(state: State<'_, AppState>) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }

    mpv.increase_volume().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn decrease_volume(state: State<'_, AppState>) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }

    mpv.decrease_volume().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn set_volume(state: State<'_, AppState>, volume: f64) -> Result<(), String> {
    let mut my_state = state.player.lock().map_err(|err| err.to_string())?;
    let mpv = my_state.as_mut().ok_or("Playing is not running")?;
    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }
    mpv.set_volume(volume.clamp(0.0, 130.0))
        .map_err(|err| err.to_string())
}

#[tauri::command]
pub fn get_current_time(state: State<'_, AppState>) -> Result<f64, String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;

    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }

    mpv.get_current_time().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn get_duration(state: State<'_, AppState>) -> Result<f64, String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;

    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }

    mpv.get_duration().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn seek_forward(state: State<'_, AppState>) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }

    mpv.seek_forward().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn seek_backward(state: State<'_, AppState>) -> Result<(), String> {
    let mut my_sate = state.player.lock().map_err(|err| err.to_string())?;
    let mpv = my_sate.as_mut().ok_or("Player is not Running")?;
    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV Proces is not running".to_string());
    }

    mpv.seek_backward().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn seek_to(state: State<'_, AppState>, seconds: f64) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    let mpv = player.as_mut().ok_or("Player is not running")?;

    if !mpv.is_running().map_err(|err| err.to_string())? {
        return Err("MPV process is not running".to_string());
    }

    mpv.seek_to(seconds.max(0.0)).map_err(|err| err.to_string())
}
