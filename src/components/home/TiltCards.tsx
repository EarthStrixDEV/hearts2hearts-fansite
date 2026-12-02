"use client"; // TiltCard takes a label function, which cannot cross from a server component

import { Photo } from "@/components/ui/Photo";
import { TiltCard } from "@/components/ui/TiltCard";
import type { MemberCardData, Rarity } from "@/components/members/profile";
import { Star } from "./Star";
import styles from "./home.module.css";

const RARITY: Record<Rarity, { label: string; bg: string; fg: string }> = {
  holo: { label: "Holo", bg: "#2B2440", fg: "#FFFFFF" },
  rare: { label: "Rare", bg: "#FFFFFF", fg: "#8A3FC9" },
  common: { label: "Common", bg: "rgba(255,255,255,.85)", fg: "#2B2440" },
};
const HEART = "M12 21s-7.5-4.6-10-9.3C.3 8.4 2.2 4 6.2 4c2.3 0 3.9 1.3 5.8 3.4C13.9 5.3 15.5 4 17.8 4c4 0 5.9 4.4 4.2 7.7C19.5 16.4 12 21 12 21z";
const SHADOW = "0 16px 32px rgba(43,36,64,.14)";

/** Member photocards: pointer-tilt with a holo sheen, click/Enter flips to quick facts. Sideways scroll under 860px. */
export function TiltCards({ cards }: { cards: MemberCardData[] }) {
  return (
    <div className={styles.pcRow}>
      {cards.map((c) => {
        const r = RARITY[c.rarity];
        return (
          <TiltCard
            key={c.slug}
            className={styles.pc}
            label={(f) => `Photocard of ${c.name}${f ? ", back side. Click to flip" : ". Click to flip for quick facts"}`}
            foil={c.rarity === "holo" ? 0.45 : 0.2}
            frontStyle={{ background: `linear-gradient(160deg,${c.color}, #FFF8F3 120%)`, boxShadow: SHADOW }}
            front={c.photo && <Photo src={c.photo} />}
            frontTop={
              <>
                <Star className="twinkle absolute" size={18} fill="#fff" style={{ right: "22%", top: "30%" }} />
                <span className="chip" style={{ position: "absolute", top: 12, right: 12, background: r.bg, color: r.fg }}>{r.label}</span>
                {!c.photo && <span className="chip" style={{ position: "absolute", top: 12, left: 12, background: "rgba(255,255,255,.85)", color: "#2B2440" }}>TODO · photo</span>}
                <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 16px 14px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", background: "linear-gradient(0deg, rgba(43,36,64,.62), rgba(43,36,64,0))" }}>
                  <span className="disp" style={{ fontSize: 26, fontWeight: 600, color: "#fff" }}>{c.name}</span>
                  <span style={{ fontSize: 14, color: "rgba(255,255,255,.92)" }}>{c.ko}</span>
                </span>
              </>
            }
            backStyle={{ background: c.color, padding: "22px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#2B2440", boxShadow: SHADOW }}
            back={
              <>
                <span className="sig" style={{ fontSize: 52, lineHeight: 1, display: "block", transform: "rotate(-6deg)" }}>{c.name}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14, lineHeight: 1.45 }}>
                  {[`Born ${c.bornLabel}`, c.nationality, c.fact].filter(Boolean).map((q) => (
                    <span key={q} style={{ display: "flex", gap: 8 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", marginTop: 4 }}><path d={HEART} fill="#2B2440" /></svg>
                      <span>{q}</span>
                    </span>
                  ))}
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", opacity: 0.75 }}>Hearts2Hearts · {c.firstPosition}</span>
              </>
            }
          />
        );
      })}
    </div>
  );
}
