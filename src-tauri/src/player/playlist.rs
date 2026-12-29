use super::libmpv::LibMpvPlayer;
use serde_json::{self, Value};

impl LibMpvPlayer {
    pub fn add_to_playlist(&self, path: &str) -> Result<(), libmpv2::Error> {
        let quoted_path = format!("\"{}\"", path.replace('\\', "\\\\").replace('"', "\\\""));

        self.mpv
            .command("loadfile", &[&quoted_path, "append-play"])?;
        Ok(())
    }
    pub fn get_playlist(&self) -> Result<Value, Box<dyn std::error::Error>> {
        let playlist = self.mpv.get_property::<String>("playlist")?;

        let playlist: Value = serde_json::from_str(&playlist)?;

        Ok(playlist)
    }
    pub fn play_next(&self) -> Result<(), libmpv2::Error> {
        self.save_position();
        self.mpv.command("playlist-next", &[])?;
        Ok(())
    }

    pub fn play_previous(&self) -> Result<(), libmpv2::Error> {
        self.save_position();
        self.mpv.command("playlist-prev", &[])?;
        Ok(())
    }
    pub fn remove_from_playlist(&self, index: usize) -> Result<(), libmpv2::Error> {
        self.mpv.command("playlist-remove", &[&index.to_string()])?;

        Ok(())
    }
    pub fn play_playlist_item(&self, index: i64) -> Result<(), libmpv2::Error> {
        self.mpv.set_property("playlist-pos", index)?;
        self.set_pause(false)
    }

    pub fn set_repeat(&self, mode: &str) -> Result<(), libmpv2::Error> {
        let (file, playlist) = match mode {
            "one" => ("inf", "no"),
            "all" => ("no", "inf"),
            _ => ("no", "no"),
        };

        self.mpv.set_property("loop-file", file)?;
        self.mpv.set_property("loop-playlist", playlist)
    }

    pub fn set_shuffle(&self, enabled: bool) -> Result<(), libmpv2::Error> {
        let command = if enabled {
            "playlist-shuffle"
        } else {
            "playlist-unshuffle"
        };

        self.mpv.command(command, &[])?;
        Ok(())
    }
}
