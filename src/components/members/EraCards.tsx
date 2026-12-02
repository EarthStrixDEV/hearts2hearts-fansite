"use client"; // TiltCard takes a label function, which cannot cross from a server component

import { Photo } from "@/components/ui/Photo";
import { TiltCard } from "@/components/ui/TiltCard";

export interface EraCard { era: string; dateLabel: string; grad: string; /** official photo from that era, or null → gradient */ photo?: string | null }

/** One tilt-and-flip card per era (MemberDetail "Photocard collection"). */
export function EraCards({ name, cards }: { name: string; cards: EraCard[] }) {
  return (
    <div className="grid gap-[18px]" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(170px, 100%), 1fr))" }}>
      {cards.map((c) => (
        <TiltCard
          key={c.era}
          radius={18}
          border={4}
          label={(f) => `${name} ${c.era} photocard, ${f ? "back side" : "front side"}. Click to flip`}
          frontStyle={{ background: c.grad, boxShadow: "0 12px 24px rgba(43,36,64,.12)" }}
          front={
            c.photo && (
              <>
                <Photo src={c.photo} />
                <span style={{ position: "absolute", inset: "45% 0 0 0", background: "linear-gradient(to top, rgba(43,36,64,.78), transparent)", display: "block" }} />
              </>
            )
          }
          frontTop={<span className="disp" style={{ position: "absolute", left: 12, right: 12, bottom: 10, fontSize: 16, fontWeight: 600, color: c.photo ? "#fff" : "#2B2440", textShadow: c.photo ? "0 1px 6px rgba(43,36,64,.5)" : undefined }}>{c.era}</span>}
          backStyle={{ background: "var(--accent)", padding: 14, display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#2B2440" }}
          back={
            <>
              <span className="sig" style={{ fontSize: 34, transform: "rotate(-6deg)", display: "block" }}>{name}</span>
              <span style={{ fontSize: 12, lineHeight: 1.4, display: "flex", flexDirection: "column", gap: 2 }}>
                <strong>{c.era}</strong>
                <span>{c.dateLabel}</span>
              </span>
            </>
          }
        />
      ))}
    </div>
  );
}
