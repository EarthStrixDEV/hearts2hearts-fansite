"use client";

import dynamic from "next/dynamic";
import { CityFallback } from "./CityFallback";
import type { CitySceneProps } from "./CityScene";
import { SceneBoundary } from "./SceneBoundary";

// The 3D chunk (three.js, fiber, drei) is only fetched when the scene is actually mounted.
const CityScene = dynamic(() => import("./CityScene"), { ssr: false });

/**
 * The map inside the /city stage. `show3d` (see `useStageMode`) mounts the WebGL scene; otherwise, and when the scene
 * throws (`onFail` flips `show3d` off), the SVG city is drawn instead.
 */
export function CityStage({ show3d, onFail, ...scene }: CitySceneProps & { show3d: boolean; onFail: () => void }) {
  if (!show3d) {
    return (
      <div data-city-mode="svg">
        <CityFallback spots={scene.spots} houses={scene.houses} night={scene.isNight} activeId={scene.hover ?? scene.view.spotId} onPick={scene.onPick} />
      </div>
    );
  }
  return (
    <div data-city-mode="3d" className="absolute inset-0 cursor-grab active:cursor-grabbing" role="img" aria-label="Interactive 3D mini city. Use the Fly to list to visit each building.">
      <SceneBoundary fallback={null} onError={onFail}>
        <CityScene {...scene} />
      </SceneBoundary>
    </div>
  );
}
