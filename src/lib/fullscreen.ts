import { useEffect, useRef, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

const CONTROLS_HIDE_MS = 1500;
const ENTER_SETTLE_MS = 700;
const RESIZE_SETTLE_MS = 250;

export function useFullscreen(canEnter: boolean) {
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const controlsRef = useRef<HTMLDivElement>(null);

  async function changeFullscreen(next: boolean) {
    if (next && !canEnter) return;

    try {
      await getCurrentWindow().setFullscreen(next);
      setFullscreen(next);
    } catch (error) {
      console.error("Failed to change fullscreen:", error);
    }
  }

  const toggleFullscreen = () => changeFullscreen(!fullscreen);

  useEffect(() => {
    if (!fullscreen) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let timer: number | undefined;

    function onResize() {
      width = Math.max(width, window.innerWidth);
      height = Math.max(height, window.innerHeight);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.innerWidth < width || window.innerHeight < height) changeFullscreen(false);
      }, RESIZE_SETTLE_MS);
    }

    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, [fullscreen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;

      const target = event.target as Element;
      if (target.closest("input:not([type=range]), textarea, [contenteditable], [role=menu]")) return;

      if (event.key === "Escape" && fullscreen) changeFullscreen(false);
      else if (event.key.toLowerCase() === "f") toggleFullscreen();
      else return;
      event.preventDefault();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreen, canEnter]);

  useEffect(() => {
    if (!fullscreen) return;

    function onDoubleClick(event: MouseEvent) {
      const target = event.target as Element;
      if (target.closest("footer, button, input, [data-slot=slider], [role=menu]")) return;
      changeFullscreen(false);
    }

    window.addEventListener("dblclick", onDoubleClick);
    return () => window.removeEventListener("dblclick", onDoubleClick);
  }, [fullscreen]);

  useEffect(() => {
    const videoOnly = fullscreen && canEnter;
    setControlsVisible(!videoOnly);
    if (!videoOnly) return;

    const enteredAt = performance.now();
    let timer: number | undefined;

    function hideLater() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const controls = controlsRef.current;
        const menuOpen = controls?.querySelector("[aria-expanded=true]");
        if (menuOpen || controls?.matches(":hover, :active")) hideLater();
        else setControlsVisible(false);
      }, CONTROLS_HIDE_MS);
    }

    function onPointerMove() {
      if (performance.now() - enteredAt < ENTER_SETTLE_MS) return;
      setControlsVisible(true);
      hideLater();
    }

    window.addEventListener("pointermove", onPointerMove);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [fullscreen, canEnter]);

  return { fullscreen, controlsVisible, controlsRef, toggleFullscreen };
}
