"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { SceneBoundary } from "@/components/city/SceneBoundary";
import { RoomPlan, planToCanvas, type PlanItem } from "./RoomPlan";
import type { SceneItem } from "./RoomScene";

// The 3D chunk (three.js, fiber, drei) is only fetched when the scene is actually mounted.
const RoomScene = dynamic(() => import("./RoomScene"), { ssr: false });

/** Returns a picture of the room as it is now: the WebGL canvas (sync) or the rasterised plan (async). */
export type RoomGrab = () => HTMLCanvasElement | Promise<HTMLCanvasElement>;

function Plan({ items, onCapture }: { items: readonly PlanItem[]; onCapture: (grab: RoomGrab | null) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    onCapture(() => (svg.current ? planToCanvas(svg.current) : Promise.reject(new Error("Room plan is not mounted"))));
    return () => onCapture(null);
  }, [onCapture]);
  return (
    <div data-room-mode="plan" style={{ width: "100%", height: "100%" }}>
      <RoomPlan items={items} svgRef={svg} />
    </div>
  );
}

/**
 * The room picture. `show3d` (see `useStageMode`) mounts the isometric WebGL room; otherwise, and when the scene throws
 * (`onFail` flips `show3d` off), the 2D plan of the same placed items is drawn. Either way `onCapture` gets a grabber.
 */
export function RoomStage({ show3d, onFail, items, reduced, onCapture, onReady }: {
  show3d: boolean;
  onFail: () => void;
  items: (SceneItem & PlanItem)[];
  reduced: boolean;
  onCapture: (grab: RoomGrab | null) => void;
  onReady: () => void;
}) {
  if (!show3d) return <Plan items={items} onCapture={onCapture} />;
  return (
    <SceneBoundary fallback={null} onError={onFail}>
      <RoomScene items={items} reduced={reduced} onCapture={onCapture} onReady={onReady} />
    </SceneBoundary>
  );
}
