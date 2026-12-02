"use client";

import { useEffect, useState } from "react";
import type { Heading } from "./markdown";
import s from "./blog.module.css";

/**
 * Sticky "on this page" list (hidden below 1000px). Anchors match the ids ArticleBody puts on headings.
 * The heading being read is marked `aria-current="location"`.
 */
export function ArticleToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;
    const inView = new Set<string>();
    // A heading is current from when it enters the top third until the next one does.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target.id);
          else inView.delete(e.target.id);
        }
        const current = headings.find((h) => inView.has(h.id));
        if (current) setActive(current.id);
      },
      { rootMargin: "-80px 0px -66% 0px" },
    );
    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;
  return (
    <nav aria-label="On this page" className={s.toc}>
      <span className="lbl">On this page</span>
      {headings.map((h) => (
        <a
          key={h.id}
          href={`#${h.id}`}
          className={`fx ${s.tocLink}`}
          style={{ paddingLeft: h.level === 3 ? 14 : 0 }}
          aria-current={active === h.id ? "location" : undefined}
        >
          {h.text}
        </a>
      ))}
    </nav>
  );
}
