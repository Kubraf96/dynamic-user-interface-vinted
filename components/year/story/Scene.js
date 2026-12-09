"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { fillText } from "./content";
import Layer from "./Layer";
import { animatedLayers, isAnimated, lastKeyTime, layerStyle, trimStyle } from "./timeline";
import styles from "./Story.module.css";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function paint(element, layer, time, exit, exitTime) {
  let extraTracks;
  if (layer.id === "card" && exit) {
    extraTracks = exit.tracks.map((track) => ({ ...track, keys: track.keys.map(([seconds, ...rest]) => [seconds + exitTime, ...rest]) }));
  }
  Object.assign(element.style, layerStyle(layer, time, extraTracks, performance.now() / 1000));
  if (layer.type === "path") {
    const trim = trimStyle(layer, time);
    if (trim) Object.assign(element.firstElementChild.style, trim);
  }
}

/** Hides the white sticker edges until the pictures on top of them can be shown, so the two appear together. */
function syncStickers(root) {
  const cleanups = [...root.querySelectorAll("img")].map((image) => {
    const edge = image.closest(`.${styles.layer}`).previousElementSibling;
    const path = edge?.tagName === "svg" && edge.firstElementChild;
    const isEdge = path && [path.getAttribute("fill"), path.getAttribute("stroke")].includes("#fefefe");
    if (image.complete || !isEdge) return undefined;

    const show = () => {
      edge.style.visibility = "";
    };
    edge.style.visibility = "hidden";
    image.addEventListener("load", show);
    image.addEventListener("error", show);
    return () => {
      show();
      image.removeEventListener("load", show);
      image.removeEventListener("error", show);
    };
  });
  return () => cleanups.forEach((cleanup) => cleanup?.());
}

/** Plays one scene from the Figma data. `exit` makes the scene's card fly out on top of the running timeline. */
export default function Scene({ scene, content, exit, onShare, shareLabel }) {
  const rootRef = useRef(null);
  const clockRef = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const layers = animatedLayers(scene.layers);
    const elements = rootRef.current.querySelectorAll("[data-animated]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clockRef.current ??= performance.now();
    const startedAt = clockRef.current;
    const exitTime = (performance.now() - startedAt) / 1000;
    const end = Math.max(lastKeyTime(scene.layers), exit ? exitTime + exit.duration : 0);
    const loops = !reduceMotion && layers.some(({ loop }) => loop);
    let frame;

    function tick(now) {
      const time = reduceMotion ? end : Math.max(0, (now - startedAt) / 1000);
      elements.forEach((element, i) => paint(element, layers[i], time, exit, exitTime));
      if (loops || time < end) frame = requestAnimationFrame(tick);
    }

    tick(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [scene, exit]);

  useIsomorphicLayoutEffect(() => syncStickers(rootRef.current), [scene]);

  return (
    <div ref={rootRef} className={styles.scene} style={{ height: scene.height, background: scene.background }}>
      {scene.layers.map((layer, i) => (
        <SceneLayer key={i} layer={layer} content={content} onShare={onShare} shareLabel={shareLabel} />
      ))}
    </div>
  );
}

function SceneLayer({ layer, ...shared }) {
  return (
    <Layer
      layer={layer}
      animated={isAnimated(layer)}
      style={layerStyle(layer, 0)}
      trim={layer.type === "path" ? trimStyle(layer, 0) : undefined}
      text={layer.text && fillText(layer.text, shared.content)}
      onShare={shared.onShare}
      shareLabel={shared.shareLabel}
    >
      {layer.children?.map((child, i) => (
        <SceneLayer key={i} layer={child} {...shared} />
      ))}
    </Layer>
  );
}
