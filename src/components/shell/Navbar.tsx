"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { NAV } from "@/lib/nav";
import { HeartIcon } from "@/components/ui/HeartIcon";
import { IconButton } from "@/components/ui/IconButton";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import s from "./Navbar.module.css";

const isOn = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

const isDark = () => document.documentElement.classList.contains("dark");
const watchTheme = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
};

export function Navbar({ siteName }: { siteName: string }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  // The class is set before first paint by THEME_SCRIPT in app/layout.tsx; this only mirrors it.
  const dark = useSyncExternalStore(watchTheme, isDark, () => false);

  const toggleDark = () => {
    const d = !dark;
    document.documentElement.classList.toggle("dark", d);
    try {
      localStorage.setItem("h2h-dark", d ? "1" : "0");
    } catch {}
  };

  const [a, b] = siteName.split("·");

  return (
    <>
      <header className="glass sticky top-0 z-50 flex h-16 items-center border-x-0 border-t-0">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-3 px-6">
          <Link href="/" className="fx flex min-h-11 items-center gap-2.5 rounded-xl text-ink-900 no-underline">
            <HeartIcon size={30} />
            <span className="disp text-xl font-semibold">
              {a}
              {b !== undefined && <span className="text-pink-700">·</span>}
              {b}
            </span>
          </Link>
          <nav className="nav-links items-center" aria-label="Main">
            {NAV.map((n) => {
              const on = isOn(path, n.href);
              return (
                <Link key={n.key} href={n.href} className={`nl${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
                  {n.label}
                  {on && (
                    <span className="absolute bottom-[3px] left-1/2 -ml-1">
                      <HeartIcon size={8} />
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <IconButton label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleDark}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
              </svg>
            </IconButton>
            <IconButton label="Open menu" className="nav-burger" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </IconButton>
          </div>
        </div>
      </header>
      <Modal open={menu} onClose={() => setMenu(false)} label="Menu">
        <div className={cn("grain", s.menu)}>
          <div className={s.top}>
            <span className="disp flex items-center gap-2.5 text-xl font-semibold">
              <HeartIcon size={30} />
              {siteName}
            </span>
            <IconButton label="Close menu" onClick={() => setMenu(false)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </IconButton>
          </div>
          <nav aria-label="Mobile" className={s.links}>
            {NAV.map((n, i) => {
              const on = isOn(path, n.href);
              return (
                <Link
                  key={n.key}
                  href={n.href}
                  className={cn("sheet-link disp", s.link)}
                  style={{ animationDelay: `${i * 40}ms` }}
                  aria-current={on ? "page" : undefined}
                  onClick={() => setMenu(false)}
                >
                  {n.label}
                  {on && <HeartIcon size={14} />}
                </Link>
              );
            })}
          </nav>
        </div>
      </Modal>
    </>
  );
}
