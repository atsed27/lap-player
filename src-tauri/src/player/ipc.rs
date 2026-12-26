use serde_json::json;
use std::io::{BufRead, BufReader, Write};
use std::os::unix::net::UnixStream;

use super::process::MpvPlayer;

impl MpvPlayer {
    fn connect(&self) -> std::io::Result<UnixStream> {
        UnixStream::connect("/tmp/lap-player-mpv.sock")
    }

    pub fn open_video(&self, path: &str) -> std::io::Result<()> {
        let mut stream = self.connect()?;

        let unpause = json!({
            "command": ["set_property", "pause", false]
        });

        writeln!(stream, "{}", unpause)?;
        let mut stream = self.connect()?;
        let command = json!({
            "command": ["loadfile", path]
        });

        writeln!(stream, "{}", command)?;

        Ok(())
    }
    pub fn toggle_playback(&self) -> std::io::Result<bool> {
        let mut stream = self.connect()?;

        let command = json!({
            "command": ["cycle", "pause"]
        });

        writeln!(stream, "{}", command)?;

        let mut reply = String::new();
        std::io::BufReader::new(stream).read_line(&mut reply)?;

        self.get_pause_state()
    }

    pub fn get_pause_state(&self) -> std::io::Result<bool> {
        let mut stream = self.connect()?;
        let command = json!({
            "command": ["get_property", "pause"]
        });

        writeln!(stream, "{}", command)?;
        let mut response = String::new();
        BufReader::new(stream).read_line(&mut response)?;

        let response: serde_json::Value =
            serde_json::from_str(&response).map_err(std::io::Error::other)?;
        // println!("re {:?}", response);
        if response["error"] != "success" {
            return Err(std::io::Error::other("Failed to get pause state"));
        }

        response["data"]
            .as_bool()
            .ok_or_else(|| std::io::Error::other("Invalid pause state"))
    }

    pub fn stop_video(&self) -> std::io::Result<()> {
        let mut stream = self.connect()?;
        let command = json!({
            "command":["stop"]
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
