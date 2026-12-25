use tauri::State;

use crate::AppState;
use crate::player::MpvPlayer;
#[tauri::command]
pub fn start_player(state: State<'_, AppState>) -> Result<(), String> {
    //  MpvPlayer::start().map_err(|error| error.to_string())?;
    let mut player = state.player.lock().map_err(|err| err.to_string())?;
    if player.is_some() {
        return Ok(());
    }
    *player = Some(MpvPlayer::start().map_err(|error| error.to_string())?);
    Ok(())
}
