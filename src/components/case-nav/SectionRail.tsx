"use client";

// Open-mode left rail: one numbered circle per case-study section.
// Labels are hidden pills that reveal on rail hover/focus (the active
// one always shows) — ported from the reference's `.dot`/`.lbl` pair.

import type { NavSection } from "./CaseNav";
import s from "./case-nav.module.css";

export function SectionRail({
  sections,
  active,
  onSelect,
  onPageLabel,
}: {
  sections: NavSection[];
  active: string;
  onSelect: (anchor: string) => void;
  onPageLabel: string;
}) {
  if (sections.length < 2) return null;

  return (
    <nav className={s.rail} aria-label={onPageLabel}>
      <span className={`${s.k} ${s.railLabel}`}>{onPageLabel}</span>
      {sections.map((sec) => {
        const isActive = sec.anchor === active;
        return (
          <button
            key={sec.anchor}
            type="button"
            className={isActive ? `${s.dot} ${s.dotOn}` : s.dot}
            onClick={() => onSelect(sec.anchor)}
            aria-current={isActive ? "location" : undefined}
            aria-label={`${sec.num} ${sec.label}`}
          >
            <span className={s.d}>{sec.num}</span>
            <span className={s.lbl}>{sec.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
