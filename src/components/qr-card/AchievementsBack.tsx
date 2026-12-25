"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { ACHIEVEMENTS, type AchievementIcon } from "@/data/achievements";
import { FlipCornerTab, useFlipCard } from "./FlipCard";
import s from "./achievements.module.css";

// The back of the hub's presentation card: a retro pixel achievements
// screen. Achievements, the count and the bar come from
// src/data/achievements.ts.

// One per theme; CSS shows the one that matches the current theme.
const LOGOS = [
  { src: "/logo-dark.png", className: s.logoDark },
  { src: "/logo-mint.png", className: s.logoMint },
  { src: "/logo-electric.png", className: s.logoElectric },
];

function PixelIcon({ name }: { name: AchievementIcon }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      {name === "pen" && <path d="M4 20l4-1 11-11-3-3L5 16z" />}
      {name === "plane" && <path d="M3 13l7-2 4-7h2l-2 7 5 1 2-3h2l-1 5 1 5h-2l-2-3-5 1 2 7h-2l-4-7-7-2z" />}
      {name === "gear" && (
        <>
          <path
            d="M9 3h6v3l2 1 2-2 4 4-2 2 1 2h3v6h-3l-1 2 2 2-4 4-2-2-2 1v3H9v-3l-2-1-2 2-4-4 2-2-1-2H-1V10h3l1-2-2-2 4-4 2 2 2-1z"
            transform="scale(.8) translate(3 3)"
          />
          <circle cx="12" cy="12" r="3" className={s.iconCut} />
        </>
      )}
      {name === "star" && <path d="M12 2l3 7h7l-6 4 2 8-6-5-6 5 2-8-6-4h7z" />}
      {name === "robot" && (
        <>
          <path d="M4 4h16v16H4z" />
          <path d="M8 9h2v2H8zM14 9h2v2h-2zM8 14h8v2H8z" className={s.iconCut} />
        </>
      )}
    </svg>
  );
}

export function AchievementsBack() {
  const { t, locale } = useLocale();
  const { flipped } = useFlipCard();
  const f = t.hub.flipCard;
  const total = ACHIEVEMENTS.length;
  const unlocked = ACHIEVEMENTS.filter((a) => a.unlocked).length;
  const percent = total ? (unlocked / total) * 100 : 0;

  return (
    <div className={s.screen}>
      <div className={s.header}>
        <span>
          <span aria-hidden="true">★ </span>
          {f.achievements}
        </span>
        <span>
          {unlocked}/{total} {f.unlocked}
        </span>
      </div>
      <div
        className={s.bar}
        role="progressbar"
        aria-label={f.achievements}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={unlocked}
      >
        <span className={s.barFill} style={{ width: `${percent}%` }} />
      </div>

      <div className={s.identity}>
        <span className={s.portrait}>
          {LOGOS.map((logo) => (
            <Image key={logo.src} src={logo.src} alt="" width={48} height={48} className={`${s.logo} ${logo.className}`} />
          ))}
        </span>
        <div className={s.who}>
          <p className={s.name}>MARCO BOSQUEZ</p>
          <p className={s.meta}>
            {f.classLine}
            <br />
            {f.mapLine}
          </p>
        </div>
      </div>

      <ul className={`${s.grid} ${flipped ? s.pop : ""}`}>
        {ACHIEVEMENTS.map((a, i) => (
          <li
            key={a.id}
            className={`${s.badge} ${a.unlocked ? "" : s.locked}`}
            style={{ "--i": i } as CSSProperties}
            title={a.description[locale]}
          >
            <span className={s.icon} aria-hidden="true">
              {a.icon ? <PixelIcon name={a.icon} /> : "?"}
            </span>
            <span className={s.text}>
              <span className={s.title}>{a.title[locale]}</span>
              <span className={s.desc}>{a.description[locale]}</span>
              {!a.unlocked && <span className="sr-only">{f.locked}</span>}
            </span>
          </li>
        ))}
      </ul>

      <FlipCornerTab label={f.flipBackLabel} className={s.tab} />
    </div>
  );
}
