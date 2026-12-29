use super::libmpv::LibMpvPlayer;
use serde_json::Value;

impl LibMpvPlayer {
    pub fn get_subtitle_tracks(&self) -> Result<Value, Box<dyn std::error::Error>> {
        let tracks = self.mpv.get_property::<String>("track-list")?;
        let tracks_json: Value = serde_json::from_str(&tracks)?;

        let subtitles = tracks_json
            .as_array()
            .map(|tra| {
                tra.iter()
                    .filter(|item| item["type"] == "sub")
                    .cloned()
                    .collect()
            })
            .unwrap_or_default();

        Ok(Value::Array(subtitles))
    }

    pub fn set_subtitle_track(&self, id: Option<i64>) -> Result<(), libmpv2::Error> {
        match id {
            Some(id) => self.mpv.set_property("sid", id),
            None => self.mpv.set_property("sid", "no"),
        }
    }
}
