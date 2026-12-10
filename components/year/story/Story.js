"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { yearContent } from "./content";
import { flow, flowImages } from "./flow";
import Scene from "./Scene";
import StoryTop from "./StoryTop";
import styles from "./Story.module.css";
import useStoryMusic from "./useStoryMusic";

// Held on to, so the browser keeps the pictures ready to be shown
let preloaded = [];

const STAGE_WIDTH = 393;
const STAGE_HEIGHT = 855;
// The top of the Figma frames only holds the phone's status bar, so that part may be cut off on short screens
const STATUS_BAR = 43;
// The distance from the top of the Figma frame to the progress bar
const PROGRESS_TOP = 58;
// The same media query as the tablet layout in globals.css
const TABLET = "(min-width: 600px) and (min-height: 600px) and (pointer: coarse)";

/** Scales the Figma frame so it fits the screen. */
function useStageScale(ref) {
  useEffect(() => {
    function fit() {
      const { clientWidth, clientHeight } = ref.current;
      const scale = Math.min(clientWidth / STAGE_WIDTH, clientHeight / (STAGE_HEIGHT - STATUS_BAR));
      const spare = clientHeight / scale - STAGE_HEIGHT;
      ref.current.style.setProperty("--scale", scale);
      const top = spare > 0 ? (spare / 2) * scale : spare * scale;
      ref.current.style.setProperty("--top", `${top}px`);

      // On phones the progress bar always fills the width of the screen, also when the frame is narrower than that.
      // On tablets the screen is much wider than the frame, so the bar keeps to the frame instead
      const tablet = window.matchMedia(TABLET).matches;
      const topScale = tablet ? scale : clientWidth / STAGE_WIDTH;
      ref.current.style.setProperty("--top-scale", topScale);
      ref.current.style.setProperty("--top-x", `${tablet ? (clientWidth - STAGE_WIDTH * scale) / 2 : 0}px`);
      ref.current.style.setProperty("--top-y", `${top + PROGRESS_TOP * (scale - topScale)}px`);
    }

    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [ref]);
}

export default function Story() {
  const router = useRouter();
  const rootRef = useRef(null);
  const [{ index, previous, exiting }, setState] = useState({ index: 0, previous: null, exiting: false });
  const [notice, setNotice] = useState("");
  const step = flow[index];
  const progress = step.overlay?.progress ?? step.scene.progress;
  useStageScale(rootRef);
  const { muted, toggleMuted } = useStoryMusic(index, step.id, exiting);

  const goTo = useCallback((from, to) => {
    // Ignore timers and taps that belong to a scene that has already been left
    setState((state) => (state.index === from ? { index: to, previous: to > from && flow[from].next ? from : null, exiting: false } : state));
  }, []);

  function advance() {
    if ((step.after && !step.skippable) || exiting) return;
    if (step.last) router.push("/profile/year");
    else if (step.exit) setState((state) => ({ ...state, exiting: true }));
    else goTo(index, index + 1);
  }

  // Back to the previous scene the viewer tapped through
  const goBack = useCallback(() => {
    let target = index - 1;
    while (target > 0 && flow[target].after) target -= 1;
    if (target >= 0) goTo(index, target);
  }, [index, goTo]);

  // Scenes that continue by themselves
  useEffect(() => {
    const seconds = exiting ? step.exit.duration : step.after;
    if (!seconds) return undefined;
    const timeout = window.setTimeout(() => goTo(index, index + 1), seconds * 1000);
    return () => window.clearTimeout(timeout);
  }, [index, exiting, step, goTo]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") router.push("/profile/year");
      if (event.key === "ArrowRight") rootRef.current.querySelector("[data-tap]").click();
      if (event.key === "ArrowLeft") goBack();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, goBack]);

  // The outgoing scene is only needed while the next one dissolves in
  useEffect(() => {
    if (previous === null) return undefined;
    const timeout = window.setTimeout(() => setState((state) => ({ ...state, previous: null })), flow[previous].next.dissolve * 1000);
    return () => window.clearTimeout(timeout);
  }, [previous]);

  // The story fills the screen, so the page behind it must not scroll
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  // Keep the browser chrome colour in sync with the scene
  useEffect(() => {
    document.body.style.background = step.scene.background;
    return () => {
      document.body.style.background = "";
    };
  }, [step]);

  useEffect(() => {
    preloaded = flowImages.map((src) => {
      const image = new Image();
      image.src = src;
      image.decode().catch(() => {});
      return image;
    });
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 2500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function share() {
    const data = { title: `Året der gik ${yearContent.year}`, text: "Se mit år på Vinted", url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(data.url);
        setNotice("Linket er kopieret");
      }
    } catch (error) {
      if (error.name !== "AbortError") setNotice("Storyen kunne ikke deles");
    }
  }

  const sceneProps = { content: yearContent, onShare: share, shareLabel: step.last ? "Del dit år" : "Del denne story" };
  const visible = previous === null ? [index] : [previous, index];

  return (
    <main ref={rootRef} className={styles.story} style={{ "--background": step.scene.background }}>
      <div className={styles.stage}>
        <button type="button" data-tap className={styles.tap} onClick={advance} aria-label="Næste" />
        <button type="button" data-back className={`${styles.tap} ${styles.back}`} onClick={goBack} aria-label="Forrige" />
        <div className={styles.scenes} aria-live="polite">
          {visible.map((i) => (
            <div
              key={i}
              className={i === index && previous !== null ? styles.dissolve : undefined}
              style={i === index && previous !== null ? { "--seconds": `${flow[previous].next.dissolve}s` } : undefined}
              aria-hidden={i === index ? undefined : true}
            >
              <Scene scene={flow[i].scene} exit={i === index && exiting ? flow[i].exit : undefined} {...sceneProps} />
              {flow[i].overlay && (
                <div className={styles.dissolve} style={{ "--seconds": "0.2s" }}>
                  <Scene scene={flow[i].overlay} {...sceneProps} />
                </div>
              )}
            </div>
          ))}
        </div>
        <p className={styles.notice} role="status">{notice}</p>
      </div>
      {progress && <StoryTop progress={progress} muted={muted} onToggleMuted={toggleMuted} />}
    </main>
  );
}
