use libmpv2::Mpv;
use libmpv2::render::{OpenGLInitParams, RenderContext, RenderParam, RenderParamApiType};
use std::ffi::c_void;

fn get_proc_address(_: &(), name: &str) -> *mut c_void {
    epoxy::get_proc_addr(name) as *mut c_void
}

pub struct LibMpvPlayer {
    pub mpv: Mpv,
}

impl LibMpvPlayer {
    pub fn new() -> Result<Self, Box<dyn std::error::Error>> {
        unsafe {
            libc::setlocale(libc::LC_NUMERIC, c"C".as_ptr());
        }
        let mpv = Mpv::with_initializer(|init| {
            init.set_property("vo", "libmpv")?;
            Ok(())
        })?;

        Ok(Self { mpv })
    }

    pub fn toggle_libmpv_playback(&self) -> Result<(), libmpv2::Error> {
        let paused = self.mpv.get_property::<bool>("pause")?;

        self.mpv.set_property("pause", !paused)?;
        Ok(())
    }
    pub fn create_render_context(&mut self) -> Result<RenderContext, libmpv2::Error> {
        RenderContext::new(
            unsafe { self.mpv.ctx.as_mut() },
            [
                RenderParam::ApiType(RenderParamApiType::OpenGl),
                RenderParam::InitParams(OpenGLInitParams {
                    get_proc_address,
                    ctx: (),
                }),
            ],
        )
    }

    pub fn open_video(&self, path: &str) -> Result<(), Box<dyn std::error::Error>> {
        if !std::path::Path::new(path).exists() {
            return Err(format!("File not found: {path}").into());
        }

        let quoted_path = format!("\"{}\"", path.replace('\\', "\\\\").replace('"', "\\\""));

        self.mpv.command("loadfile", &[&quoted_path, "replace"])?;
        self.set_pause(false)?;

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

    pub fn get_current_time(&self) -> Result<f64, libmpv2::Error> {
        self.mpv.get_property("time-pos")
    }

    pub fn get_duration(&self) -> Result<f64, libmpv2::Error> {
        self.mpv.get_property("duration")
    }

    pub fn seek(&self, position: f64) -> Result<(), libmpv2::Error> {
        let position = position.max(0.0);
        let position = position.to_string();

        self.mpv.command("seek", &[&position, "absolute"])?;

        Ok(())
    }
    pub fn stop(&self) -> Result<(), libmpv2::Error> {
        self.mpv.command("stop", &[])?;
        Ok(())
    }

    pub fn get_mute(&self) -> Result<bool, libmpv2::Error> {
        self.mpv.get_property("mute")
    }

    pub fn toggle_mute(&self) -> Result<(), libmpv2::Error> {
        let muted = self.get_mute()?;
        self.mpv.set_property("mute", !muted)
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
