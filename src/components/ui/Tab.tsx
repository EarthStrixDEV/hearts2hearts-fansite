import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import s from "./ui.module.css";

/** A row of filter or view buttons. Each Tab is a toggle button, so it uses aria-pressed. */
export function TabGroup({ label, className, ...rest }: ComponentProps<"div"> & { label: string }) {
  return <div role="group" aria-label={label} className={cn(s.tabs, className)} {...rest} />;
}

export function Tab({ selected, className, type = "button", ...rest }: ComponentProps<"button"> & { selected: boolean }) {
  return <button type={type} aria-pressed={selected} className={cn(s.tab, className)} {...rest} />;
}
