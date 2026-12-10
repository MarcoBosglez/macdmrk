"use client";

// Sidebar mode: every project in /work's order, the current one
// expanded with its sections nested underneath. Doubles as the mobile
// drawer (same component — only the width/shadow change via CSS media
// query in case-nav.module.css) with a dim backdrop behind it there.

import Link from "next/link";
import type { Project } from "@/lib/data/projects";
import { pick } from "@/components/work/project-sections";
import type { NavSection } from "./CaseNav";
import s from "./case-nav.module.css";

export function ProjectSidebar({
  animateIn,
  projects,
  currentIndex,
  locale,
  sections,
  activeSection,
  onSelectSection,
  onClose,
  onNav,
  projectsLabel,
  allWorkBackLabel,
  hideSidebarLabel,
  prevLabel,
  nextLabel,
}: {
  // Only true right after an explicit open click — see CaseNav's
  // `justOpened`. A navigation to another project while this was
  // already open remounts it fresh with this false, so it renders
  // static instead of replaying its slide-in every time.
  animateIn: boolean;
  projects: Project[];
  currentIndex: number;
  locale: "en" | "es";
  sections: NavSection[];
  activeSection: string;
  onSelectSection: (anchor: string) => void;
  onClose: () => void;
  onNav: () => void;
  projectsLabel: string;
  allWorkBackLabel: string;
  hideSidebarLabel: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const total = projects.length;
  const prev = projects[(currentIndex - 1 + total) % total];
  const next = projects[(currentIndex + 1) % total];

  // Grouped by year, newest first, so it's obvious at a glance which
  // projects are recent — a project's position in this list (the index
  // used for its "01"-style number, and for prev/next) still comes from
  // `projects`' own order, this only changes how they're *bucketed* for
  // display. Years aren't necessarily contiguous in `projects` (that
  // order is curated by hand, not sorted), so grouping has to scan the
  // whole list and collect every project for a year rather than just
  // watching for the value to change between neighbors.
  const yearGroups: [number, { p: Project; i: number }[]][] = [];
  {
    const byYear = new Map<number, { p: Project; i: number }[]>();
    projects.forEach((p, i) => {
      const list = byYear.get(p.startYear);
      if (list) list.push({ p, i });
      else byYear.set(p.startYear, [{ p, i }]);
    });
    yearGroups.push(...[...byYear.entries()].sort(([a], [b]) => b - a));
  }

  return (
    <>
      {/* Only visible (and interactive) below 900px — see .backdrop's
          media query; a plain click-to-close affordance for the drawer. */}
      <button
        type="button"
        className={`${s.backdrop} max-[899px]:block hidden`}
        onClick={onClose}
        aria-label={hideSidebarLabel}
        tabIndex={-1}
      />
      <aside className={animateIn ? `${s.side} ${s.sideEnter}` : s.side} aria-label={projectsLabel}>
        <div className={s.sideTop}>
          <Link href="/work" onClick={onNav} className={s.sideBack}>
            {allWorkBackLabel}
          </Link>
          <button
            type="button"
            className={s.ib}
            onClick={onClose}
            aria-label={hideSidebarLabel}
            aria-expanded="true"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 5v14M16 10l-2 2 2 2" />
            </svg>
          </button>
        </div>

        <nav aria-label={projectsLabel} className={s.sideNav}>
          <div className={s.k} style={{ padding: "0 10px 8px" }}>
            {projectsLabel} · {String(total).padStart(2, "0")}
          </div>
          {yearGroups.map(([year, items]) => (
            <div key={year}>
              <div className={s.yearHeader}>{year}</div>
              {items.map(({ p, i }) => {
                const isCurrent = i === currentIndex;
                const wip = p.status?.en === "in progress";
                const title = pick(p.title, locale);
                return (
                  <div key={p.slug}>
                    {isCurrent ? (
                      <div className={`${s.pj} ${s.pjOn}`} aria-current="page" aria-expanded="true">
                        <span className={s.pjNum}>{String(i + 1).padStart(2, "0")}</span>
                        <span className={s.pjSlug}>{title}</span>
                        {p.featured ? <span className={s.pjStar} aria-hidden="true">★</span> : null}
                        {wip ? <span className={s.pjWip}>wip</span> : null}
                        <span aria-hidden="true" style={{ fontSize: 10 }}>▾</span>
                      </div>
                    ) : (
                      <Link
                        href={`/work/${p.slug}`}
                        onClick={onNav}
                        className={s.pj}
                        aria-expanded="false"
                      >
                        <span className={s.pjNum}>{String(i + 1).padStart(2, "0")}</span>
                        <span className={s.pjSlug}>{title}</span>
                        {p.featured ? <span className={s.pjStar} aria-hidden="true">★</span> : null}
                        {wip ? <span className={s.pjWip}>wip</span> : null}
                        <span aria-hidden="true" style={{ fontSize: 10 }}>▸</span>
                      </Link>
                    )}

                    {isCurrent && sections.length > 1 ? (
                      <div className={s.secList}>
                        {sections.map((sec) => {
                          const isActive = sec.anchor === activeSection;
                          return (
                            <button
                              key={sec.anchor}
                              type="button"
                              className={isActive ? `${s.sec} ${s.secOn}` : s.sec}
                              onClick={() => onSelectSection(sec.anchor)}
                              aria-current={isActive ? "location" : undefined}
                            >
                              <span className={s.secNum}>{sec.num}</span>
                              {sec.label}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={s.sideBottom}>
          <Link href={`/work/${prev.slug}`} onClick={onNav} className={s.ib} style={{ width: "auto", height: 40 }}>
            ← {prevLabel}
          </Link>
          <Link
            href={`/work/${next.slug}`}
            onClick={onNav}
            className={`${s.ib} ${s.sideNextBtn}`}
            style={{ width: "auto", height: 40 }}
          >
            {nextLabel} →
          </Link>
        </div>
      </aside>
    </>
  );
}
