"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./IconButton";
import s from "./ui.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
} & ({ title: string; label?: never } | { label: string; title?: never });

/**
 * Built on <dialog>: focus stays inside, Escape closes, the page behind is inert and cannot scroll,
 * and focus returns to the opener on close.
 * With `title` it draws a card (bottom sheet on phones) with a heading and a close button.
 * With `label` it draws nothing: the caller supplies a full-screen layout (lightbox, menu).
 */
export function Modal({ open, onClose, title, label, children, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    // <dialog> only restores focus when close() runs while it is still in the page. Callers that unmount
    // the Modal to close it have already detached it by cleanup time, so the opener is focused by hand.
    const opener = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (dialog.open) dialog.close();
      opener?.focus();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cn(title ? s.dialog : s.bare, className)}
      aria-labelledby={title ? titleId : undefined}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {open &&
        (title ? (
          <div className={s.body}>
            <div className={s.head}>
              <h2 id={titleId} className={cn("disp", s.title)}>
                {title}
              </h2>
              <IconButton label="Close" onClick={onClose}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </IconButton>
            </div>
            {children}
          </div>
        ) : (
          children
        ))}
    </dialog>
  );
}
