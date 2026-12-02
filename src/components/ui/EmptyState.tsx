import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import s from "./ui.module.css";

/** Dashed box for "nothing here yet". `action` is usually a Button. */
export function EmptyState({ title, children, action, className }: { title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn(s.empty, className)}>
      <p className={cn("disp", s.emptyTitle)}>{title}</p>
      {children && <p className={s.emptyText}>{children}</p>}
      {action}
    </div>
  );
}
