use libmpv2::Mpv;

pub struct LibMpvPlayer {
    mpv: Mpv,
}

impl LibMpvPlayer {
    pub fn new() -> Result<Self, Box<dyn std::error::Error>> {
        unsafe {
            libc::setlocale(libc::LC_NUMERIC, c"C".as_ptr());
        }
        let mpv = Mpv::new()?;

        Ok(Self { mpv })
    }

    pub fn open_video(&self, path: &str) -> Result<(), Box<dyn std::error::Error>> {
        if !std::path::Path::new(path).exists() {
            return Err(format!("File not found: {path}").into());
        }

        let quoted_path = format!("\"{}\"", path.replace('\\', "\\\\").replace('"', "\\\""));

        self.mpv.command("loadfile", &[&quoted_path, "replace"])?;

        Ok(())
    }

    pub fn get_pause_state(&self) -> Result<bool, libmpv2::Error> {
        self.mpv.get_property("pause")
    }

    pub fn set_pause(&self, paused: bool) -> Result<(), libmpv2::Error> {
        self.mpv.set_property("pause", paused)
    }

    pub fn get_volume(&self) -> Result<f64, libmpv2::Error> {
        self.mpv.get_property("volume")
    }

    pub fn set_volume(&self, volume: f64) -> Result<(), libmpv2::Error> {
        self.mpv.set_property("volume", volume)
    }
}

#[test]
fn test_playback_properties() {
    let player = LibMpvPlayer::new().unwrap();

    // Set volume
    player.set_volume(50.0).unwrap();

    // Read volume
    let volume = player.get_volume().unwrap();
    assert_eq!(volume, 50.0);

    // Set pause
    player.set_pause(true).unwrap();

    // Read pause
    let paused = player.get_pause_state().unwrap();
    assert!(paused);

    player.set_pause(false).unwrap();

    let paused = player.get_pause_state().unwrap();
    assert!(!paused);
}
