"use client";

import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import s from "./TiltCard.module.css";

const FOIL = "linear-gradient(115deg, transparent 20%, rgba(255,182,213,.9) 36%, rgba(201,182,255,.9) 46%, rgba(168,216,255,.9) 56%, rgba(255,227,241,.9) 64%, transparent 78%)";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  /** Accessible name; it changes with the side that is showing. */
  label: (flipped: boolean) => string;
  /** Front content under the holo foil (photo, gradient). */
  front?: ReactNode;
  /** Front content over the foil (name, chips). */
  frontTop?: ReactNode;
  back: ReactNode;
  frontStyle?: CSSProperties;
  backStyle?: CSSProperties;
  radius?: number;
  border?: number;
  /** Foil opacity while the pointer is away. */
  foil?: number;
  className?: string;
};

/**
 * 3:4 photocard. It tilts toward the pointer with a holo foil and glare that follow it, and click/Enter flips it.
 * On touch screens it sways on its own. Under reduced motion it only flips.
 */
export function TiltCard({ label, front, frontTop, back, frontStyle, backStyle, radius = 24, border = 5, foil = 0.2, className }: Props) {
  const [tilt, setTilt] = useState<{ px: number; py: number } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const lock = useRef(0); // ignore the pointer while the flip animation runs

  const move = (e: MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion() || Date.now() < lock.current) return;
    const b = e.currentTarget.getBoundingClientRect();
    setTilt({
      px: Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)),
      py: Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)),
    });
  };
  const flip = () => {
    lock.current = Date.now() + 700;
    setFlipped((f) => !f);
    setTilt(null);
  };

  const rx = tilt ? (0.5 - tilt.py) * 30 : 0;
  const ry = tilt ? (tilt.px - 0.5) * 30 : 0;
  const hx = ((tilt ? tilt.px : 0.5) * 100).toFixed(1);
  const hy = ((tilt ? tilt.py : 0.3) * 100).toFixed(1);
  const shine = (tilt ? 0.35 + Math.hypot(tilt.px - 0.5, tilt.py - 0.5) * 1.1 : foil).toFixed(2);
  const face: CSSProperties = { borderRadius: radius, border: `${border}px solid #fff` };

  return (
    <button
      type="button"
      className={cn("fx", s.card, className)}
      style={{ borderRadius: radius }}
      aria-label={label(flipped)}
      onMouseMove={move}
      onMouseLeave={() => setTilt(null)}
      onClick={flip}
    >
      <span className={s.sway}>
        <span
          className={s.inner}
          style={{
            transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${(ry + (flipped ? 180 : 0)).toFixed(2)}deg)`,
            transition: tilt ? "transform 120ms ease-out" : "transform 650ms cubic-bezier(.34,1.56,.64,1)",
          }}
        >
          <span className={s.face} style={{ ...face, ...frontStyle }}>
            {front}
            <span className={s.layer} style={{ background: FOIL, backgroundSize: "260% 260%", backgroundPosition: `${hx}% ${hy}%`, mixBlendMode: "color-dodge", opacity: shine }} />
            <span aria-hidden="true" className={s.glare} style={{ left: `${hx}%`, top: `${hy}%`, opacity: shine }} />
            {frontTop}
          </span>
          <span className={s.face} style={{ ...face, transform: "rotateY(180deg)", ...backStyle }}>
            {back}
          </span>
        </span>
      </span>
    </button>
  );
}
