"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

const WIDE = "(min-width: 640px)";
const MOTION = "(prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const queries = [WIDE, MOTION].map((q) => window.matchMedia(q));
  for (const mq of queries) mq.addEventListener("change", onChange);
  return () => {
    for (const mq of queries) mq.removeEventListener("change", onChange);
  };
}

let webgl: boolean | undefined;
/** Whether this browser can make a WebGL context at all (probed once, then the probe context is released). */
function hasWebGL(): boolean {
  if (webgl === undefined) {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      webgl = gl !== null;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

const canUse3d = () => window.matchMedia(WIDE).matches && window.matchMedia(MOTION).matches && hasWebGL();

/**
 * Whether a stage should mount its WebGL scene: a wide screen, a visitor who allows motion, a browser with WebGL, and a
 * scene that has not crashed. The server snapshot is false, so the server and the first client render both draw the 2D
 * fallback: nothing flashes, and the 3D chunk is only downloaded when it will be used. `fail` drops to 2D for good.
 */
export function useStageMode(): { show3d: boolean; fail: () => void } {
  const prefers3d = useSyncExternalStore(subscribe, canUse3d, () => false);
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  return { show3d: prefers3d && !failed, fail };
}
