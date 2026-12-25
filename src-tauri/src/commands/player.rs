use crate::AppState;
use crate::player::MpvPlayer;
use tauri::State;

fn ensure_player_started(state: &AppState) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|err| err.to_string())?;

    if player.is_some() {
        return Ok(());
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
