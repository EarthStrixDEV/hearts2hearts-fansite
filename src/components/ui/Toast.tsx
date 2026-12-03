"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { HeartIcon } from "./HeartIcon";
import s from "./ui.module.css";

const TOAST_MS = 3000;

const ToastContext = createContext<(message: string) => void>(() => {});

/** `const toast = useToast(); toast("Saved")`. Each toast disappears after 3 seconds. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; message: string }[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const live = timers.current;
    return () => live.forEach(clearTimeout);
  }, []);

  const push = useCallback((message: string) => {
    const id = nextId.current++;
    setItems((list) => [...list, { id, message }]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setItems((list) => list.filter((t) => t.id !== id));
    }, TOAST_MS);
    timers.current.add(timer);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div role="status" aria-live="polite" className={s.toasts}>
        {items.map((t) => (
          <div key={t.id} className={s.toast}>
            <HeartIcon size={14} />
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
