"use client";

import type { CSSProperties, MouseEvent } from "react";
import { HeartIcon } from "@/components/ui/HeartIcon";
import type { CityHouse, CitySpotView } from "@/lib/db/seed/city";
import { cn } from "@/lib/utils";
import css from "./CityFallback.module.css";
import { buildIsoCity, mix, type IsoSpot, type IsoThing } from "./iso";
import { cityConfig } from "./sceneConfig";

const CFG = cityConfig("low");
const INK = CFG.ink;

function Building({ spot, night, active, onPick }: { spot: IsoSpot; night: boolean; active: boolean; onPick: (id: string) => void }) {
  const [ax, ay] = spot.anchor;
  const labelWidth = spot.name.length * 9.5 + 30;
  // A real link to the spot's page. With JavaScript a plain click selects the spot (the info card then offers the same
  // link), exactly like clicking a building in 3D; modified clicks and no-JS visits follow the link.
  const select = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onPick(spot.id);
  };
  return (
    <a href={spot.href} aria-label={spot.name} aria-current={active ? "true" : undefined} className={cn(css.b, active && css.up)} onClick={select}>
      <g className={css.body}>
        <g className={night ? css.dim : undefined}>
          {spot.faces.map((f, i) => <path key={i} d={f.d} fill={f.fill} />)}
        </g>
        {spot.lights.map((d, i) => (
          <path key={i} d={d} fill={night ? CFG.glowColor : "#FFFFFF"} fillOpacity={night ? 1 : 0.85} className={night ? css.glint : undefined} style={{ animationDelay: `${-(i % 3) * 0.7}s` }} />
        ))}
      </g>
      <path d={spot.hit} className={css.hit} />
      <g className={css.label} aria-hidden="true">
        <rect x={ax - labelWidth / 2} y={ay - 50} width={labelWidth} height={32} rx={16} fill={INK} />
        <text x={ax} y={ay - 29} fill="#FFFFFF" textAnchor="middle">{spot.name}</text>
      </g>
    </a>
  );
}

function Tree({ at, scale }: { at: readonly [number, number]; scale: number }) {
  return (
    <g transform={`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) scale(${scale})`}>
      <ellipse cx="0" cy="0" rx="9" ry="4" fill="rgba(43,36,64,.12)" />
      <rect x="-2" y="-12" width="4" height="12" rx="2" fill="#C9A98F" />
      <circle cx="0" cy="-20" r="11" fill="#BFE3CC" />
      <circle cx="-3" cy="-23" r="6" fill="#D3EEDC" />
    </g>
  );
}

/** A little person walking along a road and back, with a bob in the step. */
function Walker({ w, index }: { w: Extract<IsoThing, { kind: "walker" }>; index: number }) {
  const vars = { animationDuration: `${w.seconds}s`, "--dx": `${(w.to[0] - w.from[0]).toFixed(1)}px`, "--dy": `${(w.to[1] - w.from[1]).toFixed(1)}px` } as CSSProperties;
  return (
    <g transform={`translate(${w.from[0].toFixed(1)} ${w.from[1].toFixed(1)})`}>
      <g className={css.walker} style={vars}>
        <g className={css.bob} style={{ animationDelay: `${-index * 0.8}s` }}>
          <ellipse cx="0" cy="0" rx="6" ry="2.6" fill="rgba(43,36,64,.18)" />
          <rect x="-5" y="-17" width="10" height="14" rx="5" fill={w.color} />
          <circle cx="0" cy="-22" r="6.5" fill="#FFE6D6" />
          <path d="M-6.5 -23.5a6.5 6.5 0 0 1 13 0z" fill={w.hair} />
        </g>
      </g>
    </g>
  );
}

/**
 * Heart Town as an SVG isometric drawing, for small screens, reduced motion, no WebGL, or a 3D scene that crashed. It is
 * built from the same spots and houses as the 3D scene and renders on the server. Every building is a link to its page.
 */
export function CityFallback({ spots, houses, night, activeId, onPick }: {
  spots: readonly CitySpotView[];
  houses: readonly CityHouse[];
  night: boolean;
  /** hovered (from the legend) or selected spot: its building stays lifted */
  activeId: string | null;
  onPick: (id: string) => void;
}) {
  const city = buildIsoCity(spots, houses);
  const mood = night ? CFG.night : CFG.day;
  return (
    <div className={css.wrap}>
      <svg viewBox={city.viewBox} preserveAspectRatio="xMidYMid meet" className={css.svg} role="group" aria-label="Map of Heart Town">
        <g aria-hidden="true">
          {city.clouds.map((c, i) => (
            <g key={i} className={css.cloud} style={{ animationDelay: `${-c.offset}s` }} opacity={mood.cloudOpacity}>
              <g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.scale})`}>
                <ellipse cx="0" cy="0" rx="56" ry="18" fill="#FFFFFF" />
                <ellipse cx="26" cy="-13" rx="32" ry="20" fill="#FFFFFF" />
                <ellipse cx="-22" cy="-8" rx="22" ry="14" fill="#FFFFFF" />
              </g>
            </g>
          ))}
          <path d={city.slabZ} fill={mix(mood.slab, INK, 0.12)} />
          <path d={city.slabX} fill={mood.slab} />
          <path d={city.ground} fill={mood.ground} />
          {city.roads.map((d, i) => <path key={i} d={d} fill={mood.road} />)}
          <ellipse cx={city.plaza.at[0]} cy={city.plaza.at[1]} rx={city.plaza.rx} ry={city.plaza.ry} fill={mood.road} />
          <ellipse cx={city.plaza.at[0]} cy={city.plaza.at[1]} rx={city.plaza.rx * 0.68} ry={city.plaza.ry * 0.68} fill={night ? "#8FA8E0" : "#D6ECFF"} />
          <g transform={`translate(${(city.plaza.at[0] - 11).toFixed(1)} ${(city.plaza.at[1] - 26).toFixed(1)})`}>
            <g className={css.pulse}><HeartIcon size={22} /></g>
          </g>
        </g>

        {city.things.map((t, i) => {
          if (t.kind === "spot") return <Building key={t.spot.id} spot={t.spot} night={night} active={activeId === t.spot.id} onPick={onPick} />;
          if (t.kind === "tree") return <g key={`t${i}`} aria-hidden="true" className={night ? css.dim : undefined}><Tree at={t.at} scale={t.scale} /></g>;
          return <g key={`w${i}`} aria-hidden="true"><Walker w={t} index={i % 3} /></g>;
        })}

        <g aria-hidden="true">
          {city.hearts.map((h, i) => {
            const size = 26 * h.scale;
            return (
              <g key={i} transform={`translate(${(h.at[0] - size / 2).toFixed(1)} ${(h.at[1] - size / 2).toFixed(1)})`}>
                <g className={css.float} style={{ animationDelay: `${-h.phase}s` }}>
                  <g className={css.flip} style={{ animationDelay: `${-h.phase}s` }}><HeartIcon size={size} fill={h.color} /></g>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
