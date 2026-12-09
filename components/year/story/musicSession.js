"use client";

import StoryMusic from "./music";

// One player is shared between the year overview and the story. The "Start nu" tap unlocks it, which browsers (and
// iPhones in particular) only allow during a tap, so the music can begin with the story's very first scene.

const STORAGE_KEY = "year-story-muted";

let shared = null;
let releaseTimer = null;

// The viewer's choice to turn the music off is remembered in the browser
const listeners = new Set();
export const mutedStore = {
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

export function getStoryMusic() {
  window.clearTimeout(releaseTimer);
  if (!shared) {
    if (!window.AudioContext && !window.webkitAudioContext) return null;
    shared = new StoryMusic();
  }
  return shared;
}

/** Call during the tap that opens the story */
export function unlockStoryMusic() {
  if (mutedStore.get()) return;
  const music = getStoryMusic();
  music?.unlock();
  music?.setScene("feelGoodIntro", 0);
  music?.start();
}

/** Fades the music out when the story closes, and lets it go shortly after (unless the story opens again) */
export function releaseStoryMusic() {
  shared?.stop();
  releaseTimer = window.setTimeout(() => {
    shared?.dispose();
    shared = null;
  }, 1000);
}
