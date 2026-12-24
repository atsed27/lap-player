
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

function App() {
  async function startPlayer() {
    const result = await invoke<string>("start_player");
    console.log(result);
  }

  return (
    <main className="container">
      <h1>LapPlayer</h1>
      <button onClick={startPlayer}>
        Start MPV
      </button>
    </main>
  );
}

export default App;
