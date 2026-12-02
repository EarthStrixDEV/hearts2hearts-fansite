// Pure 2D isometric drawing of Heart Town, built from the same spots, houses and CITY_SCENE the 3D scene uses.
// No three.js here: the fallback must not pull the 3D chunk. Same view as the 3D camera (looking from +x, +z).
import { CITY_SCENE, type CityHouse, type CitySpotView } from "@/lib/db/seed/city";

export const ISO_VIEWBOX = "60 20 880 560";

export type Point = readonly [number, number];

const U = 40;
const CX = 500;
const CY = 150;
const HOUSE = 0.72; // footprint of one member house, as in the 3D scene

/** City (x, z) on the ground, `y` up, to screen (x, y). */
export const project = (x: number, z: number, y = 0): Point => [CX + (x - z) * U * 0.866, CY + (x + z) * U * 0.5 - y * U];

const poly = (points: readonly Point[]): string => "M" + points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") + " Z";

const HEX = /^#([0-9A-Fa-f]{6})$/;
function channels(hex: string): [number, number, number] {
  const m = HEX.exec(hex);
  const v = m ? parseInt(m[1], 16) : 0xffd0e2;
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
/** `hex` moved `t` (0..1) of the way towards `toward`. */
export function mix(hex: string, toward: string, t: number): string {
  const a = channels(hex);
  const b = channels(toward);
  return "#" + a.map((c, i) => Math.round(c + (b[i] - c) * t).toString(16).padStart(2, "0")).join("");
}

export interface IsoFace { d: string; fill: string }

export interface IsoSpot {
  id: string;
  name: string;
  href: string;
  /** painted in order */
  faces: IsoFace[];
  /** doors and windows: white by day, lit at night */
  lights: string[];
  /** outline of the whole lot volume: hit area and focus ring */
  hit: string;
  /** screen point just above the roof, for the name bubble */
  anchor: Point;
}

export type IsoThing =
  | { kind: "spot"; depth: number; spot: IsoSpot }
  | { kind: "tree"; depth: number; at: Point; scale: number }
  | { kind: "walker"; depth: number; from: Point; to: Point; color: string; hair: string; seconds: number };

export interface IsoCity {
  viewBox: string;
  ground: string;
  /** slab side under the +z edge and under the +x edge */
  slabZ: string;
  slabX: string;
  roads: string[];
  plaza: { at: Point; rx: number; ry: number };
  /** back to front: painting in order puts nearer things on top */
  things: IsoThing[];
  hearts: { at: Point; color: string; scale: number; phase: number }[];
  clouds: { x: number; y: number; scale: number; offset: number }[];
}

/** The three visible faces of a box standing on the ground: +z wall, +x wall, top. */
function box(x: number, z: number, w: number, d: number, h: number, [top, right, left]: readonly [string, string, string]): IsoFace[] {
  return [
    { d: poly([project(x, z + d), project(x + w, z + d), project(x + w, z + d, h), project(x, z + d, h)]), fill: left },
    { d: poly([project(x + w, z), project(x + w, z + d), project(x + w, z + d, h), project(x + w, z, h)]), fill: right },
    { d: poly([project(x, z, h), project(x + w, z, h), project(x + w, z + d, h), project(x, z + d, h)]), fill: top },
  ];
}

const outline = (x: number, z: number, w: number, d: number, h: number): string =>
  poly([project(x, z + d), project(x + w, z + d), project(x + w, z), project(x + w, z, h), project(x, z, h), project(x, z + d, h)]);

/** A door on the +z wall and two windows on the +x wall. */
function openings(x: number, z: number, w: number, d: number, h: number): string[] {
  const doorTop = Math.min(0.7, h * 0.45);
  const winH = Math.min(0.4, h * 0.22);
  const winY = Math.min(Math.max(0.5, h * 0.5), h - winH - 0.05);
  const win = (a: number, b: number) =>
    poly([project(x + w, z + d * a, winY), project(x + w, z + d * b, winY), project(x + w, z + d * b, winY + winH), project(x + w, z + d * a, winY + winH)]);
  return [
    poly([project(x + w * 0.4, z + d), project(x + w * 0.6, z + d), project(x + w * 0.6, z + d, doorTop), project(x + w * 0.4, z + d, doorTop)]),
    win(0.18, 0.42),
    win(0.58, 0.82),
  ];
}

/** One little house per member: cream walls, pitched roof in the member's colour. Same grid as the 3D `houseLayout`. */
function memberHouses(spot: CitySpotView, houses: readonly CityHouse[]): { faces: IsoFace[]; lights: string[]; top: number } {
  const { x: lx, z: lz, w, d } = spot.lot;
  const n = houses.length;
  const rows = n > 4 ? 2 : 1;
  const cols = Math.ceil(n / rows);
  const [, wallX, wallZ] = spot.colors;
  const built = houses.map((house, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const x = cols === 1 ? lx + (w - HOUSE) / 2 : lx + (c * (w - HOUSE)) / (cols - 1);
    const z = rows === 1 ? lz + (d - HOUSE) / 2 : lz + (r * (d - HOUSE)) / (rows - 1);
    const h = 0.58 + ((i * 7) % 4) * 0.07;
    const apex = project(x + HOUSE / 2, z + HOUSE / 2, h + 0.4);
    const corner = (dx: number, dz: number) => project(x + dx * HOUSE, z + dz * HOUSE, h);
    const [wallL, wallR] = box(x, z, HOUSE, HOUSE, h, [house.color, wallX, wallZ]);
    const faces: IsoFace[] = [
      wallL,
      wallR,
      { d: poly([corner(0, 0), corner(1, 0), apex]), fill: mix(house.color, "#FFFFFF", 0.35) },
      { d: poly([corner(0, 0), corner(0, 1), apex]), fill: mix(house.color, "#FFFFFF", 0.35) },
      { d: poly([corner(1, 0), corner(1, 1), apex]), fill: house.color },
      { d: poly([corner(0, 1), corner(1, 1), apex]), fill: mix(house.color, "#2B2440", 0.14) },
    ];
    const door = poly([project(x + HOUSE * 0.36, z + HOUSE), project(x + HOUSE * 0.64, z + HOUSE), project(x + HOUSE * 0.64, z + HOUSE, 0.34), project(x + HOUSE * 0.36, z + HOUSE, 0.34)]);
    return { depth: x + z, faces, door, top: h + 0.4 };
  });
  built.sort((a, b) => a.depth - b.depth);
  return { faces: built.flatMap((b) => b.faces), lights: built.map((b) => b.door), top: Math.max(...built.map((b) => b.top)) };
}

function isoSpot(spot: CitySpotView, houses: readonly CityHouse[]): IsoSpot {
  const { x, z, w, d } = spot.lot;
  const asHouses = spot.kind === "houses" && houses.length > 0;
  const body = asHouses ? memberHouses(spot, houses) : { faces: box(x, z, w, d, spot.h, spot.colors), lights: openings(x, z, w, d, spot.h), top: spot.h };
  return {
    id: spot.id,
    name: spot.name,
    href: spot.href,
    faces: body.faces,
    lights: body.lights,
    hit: outline(x, z, w, d, body.top),
    anchor: project(x + w / 2, z + d / 2, body.top),
  };
}

/** The whole drawing: ground slab, roads, plaza, one building per spot, trees and walkers sorted back to front. */
export function buildIsoCity(spots: readonly CitySpotView[], houses: readonly CityHouse[]): IsoCity {
  const S = CITY_SCENE.size;
  const things: IsoThing[] = [
    ...spots.map((spot): IsoThing => ({ kind: "spot", depth: spot.pos[0] + spot.pos[2], spot: isoSpot(spot, houses) })),
    ...CITY_SCENE.trees.map(([x, z, scale]): IsoThing => ({ kind: "tree", depth: x + z, at: project(x, z), scale })),
    ...CITY_SCENE.walkers.map((w): IsoThing => ({
      kind: "walker",
      depth: (w.from[0] + w.from[1] + w.to[0] + w.to[1]) / 2,
      from: project(w.from[0], w.from[1]),
      to: project(w.to[0], w.to[1]),
      color: w.color,
      hair: w.hair,
      seconds: w.seconds,
    })),
  ];
  things.sort((a, b) => a.depth - b.depth);
  const { plaza } = CITY_SCENE;
  return {
    viewBox: ISO_VIEWBOX,
    ground: poly([project(0, 0), project(S, 0), project(S, S), project(0, S)]),
    slabZ: poly([project(0, S), project(S, S), project(S, S, -0.4), project(0, S, -0.4)]),
    slabX: poly([project(S, 0), project(S, S), project(S, S, -0.4), project(S, 0, -0.4)]),
    roads: CITY_SCENE.roads.map((r) => poly([project(r.x, r.z), project(r.x + r.w, r.z), project(r.x + r.w, r.z + r.d), project(r.x, r.z + r.d)])),
    plaza: { at: project(plaza.x, plaza.z), rx: plaza.r * U * 1.2247, ry: plaza.r * U * 0.7071 },
    things,
    hearts: CITY_SCENE.hearts.map((h) => ({ at: project(h.pos[0], h.pos[2], h.pos[1]), color: h.color, scale: h.scale, phase: h.phase })),
    // spread along the sky by their drift offset, so they also sit apart when motion is off
    clouds: CITY_SCENE.clouds.map((c) => ({ x: 60 + c.offset * 20, y: 350 - c.y * U, scale: c.scale, offset: c.offset })),
  };
}
