use super::libmpv::LibMpvPlayer;
use serde_json::Value;

impl LibMpvPlayer {
    pub fn get_audio_tracks(&self) -> Result<Value, Box<dyn std::error::Error>> {
        let tracks = self.mpv.get_property::<String>("track-list")?;

        let tracks_json: Value = serde_json::from_str(&tracks)?;

        let audio_tracks = tracks_json
            .as_array()
            .map(|tracks| {
                tracks
                    .iter()
                    .filter(|item| item["type"] == "audio")
                    .cloned()
                    .collect()
            })
            .unwrap_or_default();

        Ok(Value::Array(audio_tracks))
    }

    pub fn has_video(&self) -> Result<bool, Box<dyn std::error::Error>> {
        let tracks = self.mpv.get_property::<String>("track-list")?;
        let tracks_json: Value = serde_json::from_str(&tracks)?;

        Ok(tracks_json
            .as_array()
            .is_some_and(|tracks| tracks.iter().any(|item| item["type"] == "video")))
    }

    pub fn set_audio_track(&self, id: Option<i64>) -> Result<(), libmpv2::Error> {
        match id {
            Some(id) => self.mpv.set_property("aid", id),
            None => self.mpv.set_property("aid", "no"),
        }
    }
}
