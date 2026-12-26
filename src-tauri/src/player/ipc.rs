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

    pub fn get_volume(&self) -> std::io::Result<f64> {
        let mut stream = self.connect()?;
        let command = json!({
            "command": ["get_property", "volume"]
        });
        writeln!(stream, "{}", command)?;
        let mut response = String::new();
        BufReader::new(stream).read_line(&mut response)?;
        let response: serde_json::Value =
            serde_json::from_str(&response).map_err(std::io::Error::other)?;
        if response["error"] != "success" {
            return Err(std::io::Error::other("Failed to get pause state"));
        }
        let get_data = response["data"]
            .as_f64()
            .ok_or_else(|| std::io::Error::other("Invalid pause state"));
        println!("vol is {:?}", get_data);
        get_data
    }

    pub fn increase_volume(&self) -> std::io::Result<()> {
        let mut stream = self.connect()?;
        let command = json!({
          "command":["add","volume",5]
        });
        writeln!(stream, "{}", command)?;

        Ok(())
    }
    pub fn decrease_volume(&self) -> std::io::Result<()> {
        let mut stream = self.connect()?;

        let command = json!({
            "command": ["add", "volume", -5]
        });

        writeln!(stream, "{}", command)?;

        Ok(())
    }

    pub fn set_volume(&self, volume: f64) -> std::io::Result<()> {
        let mut connect = self.connect()?;
        let task = json!({
            "command":["set_property","volume",volume]
        });
        writeln!(connect, "{}", task)?;
        let mut replay = String::new();
        BufReader::new(connect).read_line(&mut replay)?;

        Ok(())
    }

    pub fn get_current_time(&self) -> std::io::Result<f64> {
        let mut connect = self.connect()?;
        let command = json!({
            "command": ["get_property", "time-pos"]
        });
        writeln!(connect, "{}", command)?;
        let mut replay = String::new();
        BufReader::new(connect).read_line(&mut replay)?;
        let response: serde_json::Value = serde_json::from_str(&replay)?;
        if response["error"] != "success" {
            return Err(std::io::Error::other("Cant get curret time"));
        }
        response["data"]
            .as_f64()
            .ok_or_else(|| std::io::Error::other("Cant get curret time "))
    }
    pub fn get_duration(&self) -> std::io::Result<f64> {
        let mut stream = self.connect()?;

        let command = json!({
            "command": ["get_property", "duration"]
        });

        writeln!(stream, "{}", command)?;

        let mut response = String::new();
        BufReader::new(stream).read_line(&mut response)?;

        let response: serde_json::Value =
            serde_json::from_str(&response).map_err(std::io::Error::other)?;

        if response["error"] != "success" {
            return Err(std::io::Error::other("Failed to get duration"));
        }

        response["data"]
            .as_f64()
            .ok_or_else(|| std::io::Error::other("Invalid duration"))
    }

    pub fn seek_forward(&self) -> std::io::Result<()> {
        let mut connect = self.connect()?;
        let command = json!({
            "command": ["seek", 10, "relative"]
        });
        writeln!(connect, "{}", command)?;
        // //read get data
        // let mut replay = String::new();
        // BufReader::new(&mut replay)
        Ok(())
    }

    pub fn seek_backward(&self) -> std::io::Result<()> {
        let mut stream = self.connect()?;

        let command = json!({
            "command": ["seek", -10, "relative"]
        });

        writeln!(stream, "{}", command)?;

        Ok(())
    }

    pub fn seek_to(&self, seconds: f64) -> std::io::Result<()> {
        let mut conenction = self.connect()?;
        let command = json!({
            "command": ["seek", seconds, "absolute"]
        });
        writeln!(conenction, "{}", command)?;
        let mut reply = String::new();
        BufReader::new(conenction).read_line(&mut reply)?;

        Ok(())
    }
}

pub(super) fn send_quit(player: &MpvPlayer) -> std::io::Result<()> {
    let mut stream = player.connect()?;

    stream.write_all(b"{\"command\":[\"quit\"]}\n")?;

    Ok(())
}
