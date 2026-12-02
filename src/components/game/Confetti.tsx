"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { HeartIcon } from "@/components/ui/HeartIcon";
import s from "./Confetti.module.css";

const COUNT = 36;
const LIFETIME_MS = 4800; // longest fall (3.6s) + longest delay (0.96s), rounded up
const COLORS = ["#FF8FB8", "#C9B6FF", "#A8D8FF", "#FFE3F1", "#FFB6D5"];

/**
 * Hearts falling over the result screen, CSS only. Every value comes from the piece's index, so the burst is the
 * same on each render. Render it only when motion is allowed; it removes itself once the last heart has fallen.
 */
export function Confetti() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDone(true), LIFETIME_MS);
    return () => clearTimeout(timer);
  }, []);
  if (done) return null;

  return (
    <div className={s.wrap} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <span
          key={i}
          className={s.piece}
          style={{
            left: `${(i * 37) % 100}%`,
            "--d": `${2.2 + (i % 5) * 0.35}s`,
            "--delay": `${(i % 9) * 0.12}s`,
            "--x": `${((i * 53) % 120) - 60}px`,
            "--r": `${((i * 97) % 720) - 360}deg`,
          } as CSSProperties}
        >
          <HeartIcon size={12 + ((i * 7) % 14)} fill={COLORS[i % COLORS.length]} />
        </span>
      ))}
    </div>
  );
}
