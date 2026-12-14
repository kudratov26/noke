let audioElement: HTMLAudioElement | null = null;

export function registerAudioElement(element: HTMLAudioElement | null) {
  audioElement = element;
}

export function getAudioElement() {
  return audioElement;
}

export function seekAudio(seconds: number) {
  if (!audioElement) return;
  try {
    audioElement.currentTime = Math.max(0, seconds);
  } catch {
    // Seeking can fail before metadata is available.
  }
}

export function setAudioVolume(volume: number, muted: boolean) {
  if (!audioElement) return;
  audioElement.volume = Math.min(Math.max(volume, 0), 1);
  audioElement.muted = muted;
}
