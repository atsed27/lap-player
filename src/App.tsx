import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Button } from "@/components/ui/button";

function App() {
  const [status, setStatus] = useState("Player is stopped");

  async function startPlayer() {
    try {
      setStatus("Starting player...");
      await invoke("start_player");
      setStatus("Player started successfully");
    } catch (error) {
      console.error("Failed to start MPV:", error);
      setStatus(`Failed to start player: ${error}`);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight">LapPlayer</h1>

      <Button size="lg" onClick={startPlayer}>
        Start Player
      </Button>

      <p role="status" className="text-sm text-muted-foreground">
        {status}
      </p>
    </main>
  );
}

export default App;
