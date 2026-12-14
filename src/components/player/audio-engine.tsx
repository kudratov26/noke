"use client";

import { useEffect, useRef } from "react";
import { artworkCandidates } from "@/lib/artwork";
import {
  getAudioElement,
  registerAudioElement,
  setAudioVolume,
} from "@/lib/audio-controller";
import { recordPlay } from "@/lib/library/db";
import {
  getLocalFile,
  isLocalFileTrack,
  setLocalFileDuration,
} from "@/lib/library/local-files";
import { CC_TRACK_PREFIX, isCcTrack } from "@/lib/openverse";
import { useCurrentTrack, usePlayerStore } from "@/store/player";

export function AudioEngine() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const recordedTrackRef = useRef<string | null>(null);
  const track = useCurrentTrack();
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.preload = "metadata";
    registerAudioElement(audio);

    const store = usePlayerStore.getState();
    const storedVolume = window.localStorage.getItem("noke:volume");
    const parsedVolume = storedVolume ? Number.parseFloat(storedVolume) : Number.NaN;
    if (Number.isFinite(parsedVolume)) {
      usePlayerStore.getState().setVolume(parsedVolume);
    } else {
      setAudioVolume(store.volume, store.muted);
    }

    const onTimeUpdate = () => {
      const state = usePlayerStore.getState();
      state.setCurrentTime(audio.currentTime);
      if ("mediaSession" in navigator && state.duration > 0) {
        try {
          navigator.mediaSession.setPositionState({
            duration: state.duration,
            playbackRate: audio.playbackRate || 1,
            position: Math.min(audio.currentTime, state.duration),
          });
        } catch {
          // Position state is optional and browsers can reject edge values.
        }
      }
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        usePlayerStore.getState().setDuration(audio.duration);
        const currentTrackId = audio.dataset.trackId;
        if (currentTrackId && isLocalFileTrack(currentTrackId)) {
          void setLocalFileDuration(currentTrackId, audio.duration);
        }
      }
    };

    const onEnded = () => {
      usePlayerStore.getState().handleTrackEnded();
    };

    const onError = () => {
      if (!audio.src) return;
      const state = usePlayerStore.getState();
      state.setError("This track could not be streamed. Try another one.");
      state.setIsPlaying(false);
    };

    const onPlaying = () => {
      usePlayerStore.getState().setIsPlaying(true);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("durationchange", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    audio.addEventListener("playing", onPlaying);

    return () => {
      revokeLocalUrl(audio);
      audio.pause();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("durationchange", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("playing", onPlaying);
      registerAudioElement(null);
    };
  }, []);

  useEffect(() => {
    const audio = getAudioElement();
    if (!audio) return;
    if (!track) {
      audio.pause();
      revokeLocalUrl(audio);
      audio.removeAttribute("src");
      audio.load();
      delete audio.dataset.trackId;
      return;
    }
    if (audio.dataset.trackId === track.id) return;
    audio.dataset.trackId = track.id;
    usePlayerStore.getState().setCurrentTime(0);
    usePlayerStore.getState().setDuration(track.duration);
    usePlayerStore.getState().setError(null);

    if (isLocalFileTrack(track.id)) {
      let cancelled = false;
      void (async () => {
        const record = await getLocalFile(track.id);
        if (cancelled) return;
        if (!record) {
          usePlayerStore.getState().setError("This local file is no longer available.");
          usePlayerStore.getState().setIsPlaying(false);
          return;
        }
        revokeLocalUrl(audio);
        const objectUrl = URL.createObjectURL(record.blob);
        audio.dataset.localUrl = objectUrl;
        audio.src = objectUrl;
        audio.load();
        if (usePlayerStore.getState().isPlaying) {
          const promise = audio.play();
          if (promise) {
            promise.catch(() => {
              usePlayerStore.getState().setIsPlaying(false);
            });
          }
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    revokeLocalUrl(audio);
    audio.src = isCcTrack(track.id)
      ? `/api/cc-stream/${encodeURIComponent(track.id.slice(CC_TRACK_PREFIX.length))}`
      : `/api/stream/${encodeURIComponent(track.id)}`;
    audio.load();
  }, [track]);

  useEffect(() => {
    if (!track || recordedTrackRef.current === track.id) return;
    recordedTrackRef.current = track.id;
    void recordPlay(track);
  }, [track]);

  useEffect(() => {
    const audio = getAudioElement();
    if (!audio || !track) return;
    if (isPlaying) {
      // Local files resolve their blob URL asynchronously; the track effect
      // starts playback once the src is ready. Skip early play attempts here.
      if (audio.dataset.trackId !== track.id || !audio.getAttribute("src")) return;
      const promise = audio.play();
      if (promise) {
        promise.catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "NotAllowedError") {
            // Autoplay blocked until the next direct user gesture.
            usePlayerStore.getState().setIsPlaying(false);
          }
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, track]);

  useEffect(() => {
    setAudioVolume(volume, muted);
  }, [volume, muted]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !track) return;
    const artwork = artworkCandidates(track.artwork, "large").map((src) => ({
      src,
      sizes: "1000x1000",
      type: "image/jpeg",
    }));
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist.name,
      album: "Noke",
      artwork,
    });

    navigator.mediaSession.setActionHandler("play", () =>
      usePlayerStore.getState().setIsPlaying(true),
    );
    navigator.mediaSession.setActionHandler("pause", () =>
      usePlayerStore.getState().setIsPlaying(false),
    );
    navigator.mediaSession.setActionHandler("nexttrack", () =>
      usePlayerStore.getState().next(),
    );
    navigator.mediaSession.setActionHandler("previoustrack", () =>
      usePlayerStore.getState().previous(),
    );
    navigator.mediaSession.setActionHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") {
        usePlayerStore.getState().seek(details.seekTime);
      }
    });
    navigator.mediaSession.setActionHandler("seekforward", (details) => {
      const state = usePlayerStore.getState();
      state.seek(state.currentTime + (details.seekOffset ?? 10));
    });
    navigator.mediaSession.setActionHandler("seekbackward", (details) => {
      const state = usePlayerStore.getState();
      state.seek(state.currentTime - (details.seekOffset ?? 10));
    });

    return () => {
      navigator.mediaSession.metadata = null;
      for (const action of [
        "play",
        "pause",
        "nexttrack",
        "previoustrack",
        "seekto",
        "seekforward",
        "seekbackward",
      ] as const) {
        navigator.mediaSession.setActionHandler(action, null);
      }
    };
  }, [track]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
  }, [isPlaying]);

  return (
    <audio
      ref={audioRef}
      preload="metadata"
      crossOrigin="anonymous"
      className="hidden"
      aria-hidden="true"
    />
  );
}

function revokeLocalUrl(audio: HTMLAudioElement) {
  const url = audio.dataset.localUrl;
  if (url) {
    URL.revokeObjectURL(url);
    delete audio.dataset.localUrl;
  }
}
