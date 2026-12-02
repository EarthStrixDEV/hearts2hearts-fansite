import type { ReactNode, Ref } from "react";
import { ROOM_HALF, type Placement } from "@/lib/fan/room";
import { BOOKS, SUN, lookFor, type Look } from "./looks";
import s from "./room.module.css";

export interface PlanItem { id: string; slug: string; name: string; placement: Placement }

// Plan units: 100 per room unit, x to the right, z down. The left wall (x = -ROOM_HALF) and the back wall (z = -ROOM_HALF)
// are drawn; the two near sides are open, as in the 3D room. Colours are attributes (not CSS) so the SVG can be exported.
const U = 100;
const HALF = ROOM_HALF * U;
const WALL = 20;
const PAD = 60;
const INK = "#2B2440";
const FONT = "ui-rounded, system-ui, sans-serif";
const BULBS = 13;

/** Half extents (across, down) of a look seen from above, before rotation. */
function extent(look: Look): [number, number] {
  switch (look.shape) {
    case "box": return [look.size[0] * U / 2, look.size[2] * U / 2];
    case "disc": return [look.diameter * U / 2, look.diameter * U / 2];
    case "panel": return [look.size[0] * U / 2 + 7, 10];
    case "shelf": return [110, 25];
    case "lamp": return [32, 32];
    case "lights": return [HALF, HALF];
  }
}

function Shape({ look }: { look: Look }): ReactNode {
  switch (look.shape) {
    case "box":
      return <rect x={-look.size[0] * U / 2} y={-look.size[2] * U / 2} width={look.size[0] * U} height={look.size[2] * U} rx="10" fill={look.color} stroke="#FFFFFF" strokeWidth="4" />;
    case "disc":
      return <circle r={look.diameter * U / 2} fill={look.color} stroke="#FFFFFF" strokeWidth="4" />;
    case "panel":
      return <rect x={-look.size[0] * U / 2} y="-7" width={look.size[0] * U} height="14" rx="4" fill={look.color} stroke="#FFFFFF" strokeWidth="5" />;
    case "shelf":
      return (
        <>
          <rect x="-110" y="-25" width="220" height="50" rx="8" fill="#E2C8B0" />
          {BOOKS.map((c, i) => <rect key={c} x={-82 + i * 35} y="-17" width="24" height="34" rx="4" fill={c} />)}
        </>
      );
    case "lamp":
      return (
        <>
          <circle r="32" fill="#FFFFFF" stroke="#E8E3F4" strokeWidth="3" />
          <circle r="16" fill="#A8D8FF" className={s.planGlow} />
        </>
      );
    case "lights":
      return (
        <>
          {Array.from({ length: BULBS }, (_, i) => {
            const at = -HALF + 15 + i * ((HALF * 2 - 30) / (BULBS - 1));
            const delay = { animationDelay: `${-(i % 4) * 0.5}s` };
            return (
              <g key={i}>
                <circle cx={-HALF + 5} cy={at} r="8" fill={SUN} stroke="#FFFFFF" strokeWidth="2" className={s.planGlow} style={delay} />
                <circle cx={at} cy={-HALF + 5} r="8" fill={SUN} stroke="#FFFFFF" strokeWidth="2" className={s.planGlow} style={delay} />
              </g>
            );
          })}
        </>
      );
  }
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Where an item's name goes: under the shape, kept inside the floor. Big floor discs carry it in the middle. */
function labelAt(look: Look, p: Placement): [number, number] {
  const cx = p.x * U, cz = p.z * U;
  if (look.shape === "lights") return [cx - 190, cz + HALF - 22];
  if (look.shape === "disc" && look.diameter > 2) return [cx, cz + 8];
  const [across, down] = extent(look);
  const turned = Math.abs(Math.sin((p.rot * Math.PI) / 180)) > 0.7071;
  return [clamp(cx, -HALF + 80, HALF - 80), clamp(cz + (turned ? across : down) + 30, -HALF + 30, HALF + 30)];
}

/**
 * The room from above: floor, the two back walls and every placed item at its x / z, drawn from the same `looks` the 3D
 * placeholders use. Shown on small screens, with reduced motion, without WebGL and when the 3D scene fails.
 */
export function RoomPlan({ items, svgRef }: { items: readonly PlanItem[]; svgRef?: Ref<SVGSVGElement> }) {
  const drawn = items
    .map((item) => ({ item, look: lookFor(item.slug) }))
    .sort((a, b) => a.item.placement.y - b.item.placement.y || extent(b.look)[0] - extent(a.look)[0]);
  const box = HALF + WALL + PAD;
  return (
    <svg ref={svgRef} viewBox={`${-box} ${-box} ${box * 2} ${box * 2}`} preserveAspectRatio="xMidYMid meet" className={s.planSvg} aria-hidden="true">
      <rect x={-HALF} y={-HALF} width={HALF * 2} height={HALF * 2} rx="14" fill="#F3E4D6" />
      {Array.from({ length: ROOM_HALF * 2 - 1 }, (_, i) => {
        const at = -HALF + (i + 1) * U;
        return (
          <g key={i} stroke={INK} strokeOpacity="0.06" strokeWidth="2">
            <line x1={at} y1={-HALF} x2={at} y2={HALF} />
            <line x1={-HALF} y1={at} x2={HALF} y2={at} />
          </g>
        );
      })}
      <rect x={-HALF - WALL} y={-HALF - WALL} width={WALL} height={HALF * 2 + WALL} rx="8" fill="#F2CFE0" />
      <rect x={-HALF - WALL} y={-HALF - WALL} width={HALF * 2 + WALL} height={WALL} rx="8" fill="#D9CCF5" />
      {drawn.map(({ item, look }) => (
        <g key={item.id} transform={`translate(${item.placement.x * U} ${item.placement.z * U}) rotate(${-item.placement.rot})`}>
          <Shape look={look} />
        </g>
      ))}
      {drawn.map(({ item, look }) => {
        const [x, y] = labelAt(look, item.placement);
        return (
          <text key={item.id} x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize="24" fontWeight="600" fill={INK} stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke">
            {item.name}
          </text>
        );
      })}
      {drawn.length === 0 && (
        <text x="0" y="8" textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="600" fill="#6E6787">Nothing placed yet</text>
      )}
    </svg>
  );
}

/** Rasterises the plan SVG (for the share PNG). Works because the drawing carries its colours as attributes. */
export function planToCanvas(svg: SVGSVGElement, size = 1040): Promise<HTMLCanvasElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(size));
  clone.setAttribute("height", String(size));
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("2D canvas unavailable"));
      ctx.drawImage(img, 0, 0, size, size);
      resolve(canvas);
    };
    img.onerror = () => reject(new Error("Could not draw the room plan"));
    img.src = url;
  });
}
