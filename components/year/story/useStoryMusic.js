"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { getStoryMusic, mutedStore, releaseStoryMusic } from "./musicSession";
import { soundFor } from "./soundtrack";

// Taps that browsers count as permission to play sound. On phones, pointerdown alone does not count.
const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"];

/**
 * Plays the music while the story is open. It starts with the first scene when the "Start nu" tap has already
 * unlocked the sound; otherwise (e.g. when the page is opened directly) at the viewer's first tap or key press.
 */
export default function useStoryMusic(index, sceneId, exiting) {
  const musicRef = useRef(null);
  const sceneRef = useRef(sceneId);
  const previousIndex = useRef(index);
  const muted = useSyncExternalStore(mutedStore.subscribe, mutedStore.get, mutedStore.getServer);

  const play = useCallback(() => {
    musicRef.current ??= getStoryMusic();
    const music = musicRef.current;
    if (!music) return;
    const starting = !music.playing;
    const { section, level, sfx, holdMusic, bells } = soundFor(sceneRef.current);
    music.setScene(section, level, bells);
    music.start();
    if (starting) music.playEffects(sfx, { holdMusic });
  }, []);

  useEffect(() => {
    if (muted) return undefined;
    play();

    function onGesture() {
      play();
      if (musicRef.current?.running) GESTURES.forEach((name) => window.removeEventListener(name, onGesture));
    }

    GESTURES.forEach((name) => window.addEventListener(name, onGesture));
    return () => GESTURES.forEach((name) => window.removeEventListener(name, onGesture));
  }, [muted, play]);

  useEffect(
    () => () => {
      releaseStoryMusic();
      musicRef.current = null;
    },
    [],
  );

  // Silent while the tab or the phone's browser is in the background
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
    const { section, level, sfx, holdMusic, bells } = soundFor(sceneId);
    music.setScene(section, level, bells);
    music.playEffects(sfx, { holdMusic });
  }, [index, sceneId]);

  useEffect(() => {
    if (exiting) {
      const { exit, holdMusic } = soundFor(sceneId);
      musicRef.current?.playEffects(exit, { holdMusic });
    }
  }, [exiting, sceneId]);

  function toggleMuted() {
    if (muted) play();
    else musicRef.current?.stop();
    mutedStore.set(!muted);
  }

  return { muted, toggleMuted };
}
