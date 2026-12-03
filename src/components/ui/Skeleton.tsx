import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Shimmering placeholder block. Size it with `className` or `style`; it is hidden from screen readers. */
export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" className={cn("shimmer rounded-2xl", className)} style={style} />;
}
