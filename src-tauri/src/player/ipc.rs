use serde_json::json;
use std::io::Write;
use std::os::unix::net::UnixStream;

use super::process::MpvPlayer;

impl MpvPlayer {
    fn connect(&self) -> std::io::Result<UnixStream> {
        UnixStream::connect("/tmp/lap-player-mpv.sock")
    }

    pub fn open_video(&self, path: &str) -> std::io::Result<()> {
        let mut stream = self.connect()?;

        let command = json!({
            "command": ["loadfile", path]
        });

        writeln!(stream, "{}", command)?;

        Ok(())
    }
}

pub(super) fn send_quit(player: &MpvPlayer) -> std::io::Result<()> {
    let mut stream = player.connect()?;

    stream.write_all(b"{\"command\":[\"quit\"]}\n")?;

    Ok(())
}
