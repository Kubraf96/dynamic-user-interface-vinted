// Small keyframe engine for the motion data in ./scenes (exported from Figma).
// A track is { prop, op: "set" | "add" | "multiply", keys: [[seconds, value, easing], ...] }.
// Layers scale around their centre, or around `origin` (a point in the parent) when they have one.
// Layers with `loop` start over after that many seconds (with `sync`, in step across scenes).
// As in Figma, the easing of a key describes the way *to* that key from the previous one.

const bezierCache = new Map();

function cubicBezier([x1, y1, x2, y2]) {
  const axis = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 22; i += 1) {
      const middle = (low + high) / 2;
      if (axis(middle, x1, x2) < x) low = middle;
      else high = middle;
    }
    return axis((low + high) / 2, y1, y2);
  };
}

function ease(easing, progress) {
  if (easing === "linear") return progress;
  if (easing === "hold") return 0;
  const key = easing.join();
  if (!bezierCache.has(key)) bezierCache.set(key, cubicBezier(easing));
  return bezierCache.get(key)(progress);
}

function valueAt(keys, time) {
  if (time <= keys[0][0]) return keys[0][1];
  const next = keys.findIndex(([seconds]) => seconds > time);
  if (next === -1) return keys[keys.length - 1][1];

  const [startTime, start] = keys[next - 1];
  const [endTime, end, easing] = keys[next];
  const amount = ease(easing, (time - startTime) / (endTime - startTime));
  const mix = (from, to) => from + (to - from) * amount;
  return Array.isArray(start) ? start.map((from, i) => mix(from, end[i])) : mix(start, end);
}

function stateAt(layer, time, extraTracks = []) {
  const state = { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: layer.opacity ?? 1, trimStart: 0, trimEnd: 1 };
  let opacity = 1;

  for (const track of [...(layer.tracks ?? []), ...extraTracks]) {
    const value = valueAt(track.keys, time);
    switch (track.prop) {
      case "x":
      case "y":
      case "rotate":
        state[track.prop] += value;
        break;
      case "xy":
        state.x += value[0];
        state.y += value[1];
        break;
      case "scale":
        state.scaleX *= value[0];
        state.scaleY *= value[1];
        break;
      case "scaleX":
      case "scaleY":
        state[track.prop] *= value;
        break;
      case "width":
        state.scaleX *= value / layer.size[0];
        // Width grows from the left edge, so the scale origin is compensated
        state.x += (value - layer.size[0]) / 2;
        break;
      case "opacity":
        if (track.op === "set") state.opacity = value;
        else opacity *= value;
        break;
      default:
        state[track.prop] = value;
    }
  }

  state.opacity *= opacity;
  return state;
}

/** CSS for a layer at a given time. Movement and rotation happen around the layer's centre, in its parent's space. */
export function layerStyle(layer, time, extraTracks, pageTime = time) {
  // A `sync` loop follows the page clock instead of the scene's, so it carries on unbroken into the next scene
  const loopTime = layer.sync ? pageTime : time;
  const state = stateAt(layer, layer.loop ? loopTime % layer.loop : time, extraTracks);
  const [a, b, c, d, e, f] = layer.m;
  const halfWidth = layer.size[0] / 2;
  const halfHeight = layer.size[1] / 2;
  const centreX = a * halfWidth + c * halfHeight + e;
  const centreY = b * halfWidth + d * halfHeight + f;

  if (layer.origin) {
    // Scaling around another point than the centre also moves the centre
    state.x += (centreX - layer.origin[0]) * (state.scaleX - 1);
    state.y += (centreY - layer.origin[1]) * (state.scaleY - 1);
  }

  let transform = `translate(${centreX + state.x}px, ${centreY + state.y}px)`;
  // Figma counts rotation counter-clockwise, CSS clockwise
  if (state.rotate) transform += ` rotate(${-state.rotate}deg)`;
  transform += ` matrix(${a}, ${b}, ${c}, ${d}, 0, 0)`;
  if (state.scaleX !== 1 || state.scaleY !== 1) transform += ` scale(${state.scaleX}, ${state.scaleY})`;
  transform += ` translate(${-halfWidth}px, ${-halfHeight}px)`;

  return { transform, opacity: state.opacity };
}

const isTrimmed = (layer) => layer.tracks?.some(({ prop }) => prop === "trimStart" || prop === "trimEnd");

/** Dash attributes that draw a stroke from trimStart to trimEnd (paths use pathLength="1"). */
export function trimStyle(layer, time) {
  if (!isTrimmed(layer)) return undefined;
  const { trimStart, trimEnd } = stateAt(layer, time);
  const length = Math.max(0, trimEnd - trimStart);
  if (length >= 0.9999) return { strokeDasharray: "none", strokeDashoffset: 0, visibility: "inherit" };
  return {
    strokeDasharray: `${length} 2`,
    strokeDashoffset: -trimStart,
    visibility: length > 0.0005 ? "inherit" : "hidden",
  };
}

/** Every layer that has to be updated per frame, in the same order as they appear in the DOM. */
export function animatedLayers(layers) {
  return layers.flatMap((layer) => [...(isAnimated(layer) ? [layer] : []), ...animatedLayers(layer.children ?? [])]);
}

export function isAnimated(layer) {
  return Boolean(layer.tracks || layer.id);
}

export function lastKeyTime(layers) {
  return Math.max(0, ...animatedLayers(layers).flatMap(({ tracks = [] }) => tracks.map(({ keys }) => keys[keys.length - 1][0])));
}
