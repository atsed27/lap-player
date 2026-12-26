use std::process::{Child, Command, Stdio};

#[derive(Debug)]
pub struct MpvPlayer {
    process: Child,
}

impl MpvPlayer {
    pub fn start() -> std::io::Result<Self> {
        let process = Command::new("mpv")
            .arg("--idle=yes")
            .arg("--input-ipc-server=/tmp/lap-player-mpv.sock")
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()?;

        Ok(Self { process })
    }

    pub fn is_running(&mut self) -> std::io::Result<bool> {
        println!("self {:?}", self.process);
        match self.process.try_wait()? {
            None => Ok(true),
            Some(_) => Ok(false),
        }
    }

    pub fn kill(&mut self) -> std::io::Result<()> {
        self.process.kill()?;
        self.process.wait()?;

        Ok(())
    }

    pub fn shutdown(&mut self) -> std::io::Result<()> {
        if !self.is_running()? {
            return Ok(());
        }

        let result = (|| {
            super::ipc::send_quit(self)?;
            Ok::<(), std::io::Error>(())
        })();

        if result.is_err() {
            self.process.kill()?;
        }

        self.process.wait()?;

        Ok(())
    }
}
