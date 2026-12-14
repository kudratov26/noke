"use client";

import { useEffect } from "react";
import { usePlayerStore } from "@/store/player";

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest("input, textarea, select, [contenteditable='true'], button, a"),
  );
}

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      const state = usePlayerStore.getState();
      switch (event.code) {
        case "Space":
          event.preventDefault();
          state.togglePlay();
          break;
        case "ArrowRight":
          event.preventDefault();
          if (event.shiftKey) state.next();
          else state.seek(state.currentTime + 5);
          break;
        case "ArrowLeft":
          event.preventDefault();
          if (event.shiftKey) state.previous();
          else state.seek(state.currentTime - 5);
          break;
        case "KeyN":
          if (event.shiftKey) {
            event.preventDefault();
            state.next();
          }
          break;
        case "KeyP":
          if (event.shiftKey) {
            event.preventDefault();
            state.previous();
          }
          break;
        case "KeyM":
          event.preventDefault();
          state.toggleMute();
          break;
        case "KeyS":
          event.preventDefault();
          state.toggleShuffle();
          break;
        case "KeyR":
          event.preventDefault();
          state.cycleRepeat();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
}
