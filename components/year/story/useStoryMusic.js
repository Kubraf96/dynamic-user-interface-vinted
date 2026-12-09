"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import StoryMusic from "./music";
import { soundFor } from "./soundtrack";

const STORAGE_KEY = "year-story-muted";

// The viewer's choice to turn the music off is remembered in the browser
const listeners = new Set();
const mutedStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: () => window.localStorage.getItem(STORAGE_KEY) === "true",
  getServer: () => false,
  set(value) {
    window.localStorage.setItem(STORAGE_KEY, String(value));
    listeners.forEach((listener) => listener());
  },
};

/**
 * Plays the background music while the story is open. Browsers only allow sound after the viewer has interacted with
 * the page, so the music starts at the first tap or key press, or when the sound is turned on with the button.
 */
export default function useStoryMusic(index, sceneId, exiting) {
  const musicRef = useRef(null);
  const sceneRef = useRef(sceneId);
  const previousIndex = useRef(index);
  const muted = useSyncExternalStore(mutedStore.subscribe, mutedStore.get, mutedStore.getServer);

  const play = useCallback(() => {
    if (!musicRef.current) {
      if (!window.AudioContext && !window.webkitAudioContext) return;
      musicRef.current = new StoryMusic();
    }
    const { section, level } = soundFor(sceneRef.current);
    musicRef.current.setScene(section, level);
    musicRef.current.start();
  }, []);

  useEffect(() => {
    if (muted) return undefined;
    window.addEventListener("pointerdown", play, { once: true });
    window.addEventListener("keydown", play, { once: true });
    return () => {
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("keydown", play);
    };
  }, [muted, play]);

  useEffect(
    () => () => {
      musicRef.current?.dispose();
      musicRef.current = null;
    },
    [],
  );

  // Silent while the tab is in the background
  useEffect(() => {
    function onVisibilityChange() {
      if (!musicRef.current || muted) return;
      if (document.hidden) musicRef.current.stop();
      else play();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [muted, play]);

  // Each scene sets the section and how built-up it is, and plays the sound effects for its animation
  useEffect(() => {
    if (previousIndex.current === index) return;
    previousIndex.current = index;
    sceneRef.current = sceneId;
    const music = musicRef.current;
    if (!music) return;
    const { section, level, sfx } = soundFor(sceneId);
    music.setScene(section, level);
    music.playEffects(sfx);
  }, [index, sceneId]);

  useEffect(() => {
    if (exiting) musicRef.current?.playEffects(soundFor(sceneId).exit);
  }, [exiting, sceneId]);

  function toggleMuted() {
    if (muted) play();
    else musicRef.current?.stop();
    mutedStore.set(!muted);
  }

  return { muted, toggleMuted };
}
