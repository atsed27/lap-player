import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// shadcn's dark theme is enabled by the "dark" class; keep it in sync with the OS
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
const syncTheme = () =>
  document.documentElement.classList.toggle("dark", darkQuery.matches);
syncTheme();
darkQuery.addEventListener("change", syncTheme);

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
