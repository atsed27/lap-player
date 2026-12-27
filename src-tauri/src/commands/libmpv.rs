use tauri::State;

use crate::LibMpvState;

#[tauri::command]
pub fn start_libmpv_player(state: State<'_, LibMpvState>) -> Result<(), String> {
    let mut player = state.player.lock().map_err(|e| e.to_string())?;

    if player.is_none() {
        *player = Some(crate::player::libmpv::LibMpvPlayer::new().map_err(|err| err.to_string())?);
    }
    Ok(())
}
