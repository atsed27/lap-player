use std::io;
use std::process::{Child, Command};

#[derive(Debug)]
pub struct MpvPlayer {
    process: Child,
}

impl MpvPlayer {
    pub fn start() -> io::Result<Self> {
        let process = Command::new("mpv")
            .arg("--idle=yes")
            .arg("--input-ipc-server=/tmp/lap-player-mpv.sock")
            .spawn()?;

        Ok(Self { process })
    }
}
