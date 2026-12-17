// Drawings made in code for the `diagram` aside. To add one: draw it
// here, then add its name to AsideBlock in lib/data/projects.ts and to
// DIAGRAMS below.

import type { Locale } from "@/lib/i18n/dictionaries";
import s from "./case-study.module.css";

const HILL = {
  en: {
    title: "Same move, two costs",
    alt: "A flat move of 10 units costs about 11.4 when it walks over a hill",
    over: "walked over the hill · 11.4",
    flat: "flat distance · 10.0",
  },
  es: {
    title: "El mismo movimiento, dos costos",
    alt: "Un movimiento plano de 10 unidades cuesta cerca de 11.4 cuando pasa por encima de una colina",
    over: "caminando sobre la colina · 11.4",
    flat: "distancia en plano · 10.0",
  },
};

// The flat line is 480 units long and the curve 546: 11.4 to the line's 10.
const CURVE = "M20 152 C120 152 150 36 260 36 C370 36 400 152 500 152";

function HillCost({ locale }: { locale: Locale }) {
  const c = HILL[locale] ?? HILL.en;
  return (
    <div className={s.diagram}>
      <div className={s.k}>{c.title}</div>
      <svg viewBox="0 0 520 184" role="img" aria-label={c.alt}>
        <path d={`${CURVE} L500 182 L20 182 Z`} fill="var(--tp)" opacity="0.1" />
        <path d={CURVE} fill="none" stroke="var(--tp)" strokeWidth="3" />
        <path d="M20 152 H500" stroke="var(--tfg)" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 6" />
        <circle cx="20" cy="152" r="7" fill="var(--tfg)" />
        <circle cx="500" cy="152" r="7" className={s.goal} />
        <text x="260" y="20" textAnchor="middle" fill="var(--tp)">
          {c.over}
        </text>
        <text x="260" y="140" textAnchor="middle" fill="var(--tfg)">
          {c.flat}
        </text>
      </svg>
    </div>
  );
}

export const DIAGRAMS = { "hill-cost": HillCost };
