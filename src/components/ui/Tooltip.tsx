"use client";

import { cloneElement, useId, useState, type ReactElement } from "react";
import s from "./ui.module.css";

/** Shows `label` on hover and keyboard focus. Escape dismisses it. The child must accept aria-describedby. */
export function Tooltip({ label, children }: { label: string; children: ReactElement<{ "aria-describedby"?: string }> }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span
      className={s.tipWrap}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      {cloneElement(children, { "aria-describedby": id })}
      {open && (
        <span role="tooltip" id={id} className={s.tip}>
          {label}
        </span>
      )}
    </span>
  );
}
