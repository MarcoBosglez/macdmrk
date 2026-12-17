"use client";

// The case-study nav for /work/<slug> — replaces the old top bar that
// used to portal into the site chrome bar (see progress-nav.tsx,
// removed). Two modes:
//  - "open" (default): a left rail of section dots + a right edge tab
//    previewing the next project.
//  - "sidebar": a 290px panel listing every project (current one
//    expanded with its sections), reached via the rail-toggle button
//    or the next-project tab.
// Below 900px neither the rail nor the tab show — a slim top bar
// replaces them, and the sidebar becomes a full-height drawer.
//
// The chosen mode is remembered (localStorage, try/catched). This is a
// statically-generated page (no visitor-specific data at request time),
// so the server-rendered markup is always the SSR-safe default ("open",
// desktop) — the real, remembered mode is read in a useLayoutEffect, so
// it settles in before the browser's first paint rather than one
// visible tick after it (a plain useEffect runs after that paint).
// data-mode on .root drives both the nav's own shape (rail+tab vs
// sidebar, via conditional rendering below) and the content's left
// padding (case-nav.module.css) off that same `mode` state, so the two
// can only ever change together — they used to be driven by separate
// mechanisms (a blocking pre-paint script for the padding, a post-mount
// effect for the rendered shape) that could disagree for a few hundred
// ms right after a fresh load, reserving room for the sidebar while the
// rail/tab — the "closed" look — was still what was actually on screen.
//
// A lazy useState initializer (reading localStorage inline, during the
// first render) looked like the more direct fix, but that makes the
// client's first render disagree with the static server HTML, and React
// discards and regenerates the whole subtree to recover from that — in
// testing that was worse, not better: visibly slower to settle, and for
// one render it showed the sidebar with the *old* "open"-mode padding.

import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import type { Project } from "@/lib/data/projects";
import { useSound } from "@/components/providers/sound-provider";
import { PrefsPill } from "./PrefsPill";
import { SectionRail } from "./SectionRail";
import { NextProjectTab } from "./NextProjectTab";
import { ProjectSidebar } from "./ProjectSidebar";
import s from "./case-nav.module.css";

export type NavSection = { anchor: string; num: string; label: string };

type Mode = "open" | "sidebar";
const STORAGE_KEY = "case-nav-mode";
const MOBILE_QUERY = "(max-width: 899px)";

function readStoredMode(): Mode {
  try {
    return localStorage.getItem(STORAGE_KEY) === "sidebar" ? "sidebar" : "open";
  } catch {
    return "open";
  }
}

function writeMode(mode: Mode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage blocked (private mode, quota) — mode just won't persist.
  }
}

// Scroll-spy over the case-study sections, same approach as the old
// progress-nav.tsx: the page's own scroll container is tagged
// [data-project-scroll] (the window never scrolls here on desktop).
function useActiveSection(sections: NavSection[]) {
  const [active, setActive] = useState(sections[0]?.anchor);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-project-scroll]");
    const els = sections.map((x) => document.getElementById(x.anchor)).filter((el): el is HTMLElement => !!el);
    if (!root || !els.length) return;
    let inView = els[0].id;
    // Both ends of the page need help: the last section is often too
    // short to ever reach the observer's band, and above the first one
    // (the hero) there's nothing in the band at all.
    const update = () => {
      const atEnd = root.scrollTop > 0 && root.scrollTop + root.clientHeight >= root.scrollHeight - 4;
      const above = els[0].getBoundingClientRect().top - root.getBoundingClientRect().top > root.clientHeight * 0.3;
      setActive(atEnd ? els[els.length - 1].id : above ? els[0].id : inView);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (!visible.length) return;
        const top = visible.reduce((a, b) => (a.boundingClientRect.top < b.boundingClientRect.top ? a : b));
        inView = top.target.id;
        update();
      },
      { root, rootMargin: "-15% 0px -70% 0px", threshold: 0 },
    );
    els.forEach((el) => observer.observe(el));
    root.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      root.removeEventListener("scroll", update);
    };
  }, [sections]);
  return active;
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  // useLayoutEffect, not useEffect: this needs to settle before the
  // browser's first paint (see the big comment up top), not one visible
  // tick after it.
  useLayoutEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    setMobile(mq.matches);
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

export function CaseNav({
  project,
  projects,
  index,
  sections,
  locale,
  t,
  onNav,
  children,
}: {
  project: Project;
  projects: Project[];
  index: number;
  sections: NavSection[];
  locale: Locale;
  t: Dictionary;
  onNav: () => void;
  children: React.ReactNode;
}) {
  const { playClick } = useSound();
  const [mode, setModeState] = useState<Mode>("open");
  // Same useLayoutEffect reasoning as useIsMobile above.
  useLayoutEffect(() => {
    setModeState(readStoredMode());
  }, []);
  // Whether the sidebar should play its slide-in entrance — only true
  // right after an explicit open click in THIS mount. Navigating to a
  // different project while the sidebar is already open fully remounts
  // CaseNav (new route segment), which would otherwise replay the
  // entrance animation on every single project switch — the sidebar is
  // meant to read as the static, unchanging part of the UI there, with
  // only the page content underneath it changing. Starting "sidebar"
  // mode from a persisted/remembered state (not a fresh click) also
  // gets no animation, for the same reason.
  const [justOpened, setJustOpened] = useState(false);
  const isMobile = useIsMobile();
  const active = useActiveSection(sections) ?? sections[0]?.anchor;

  const setMode = useCallback((next: Mode) => {
    setModeState(next);
    writeMode(next);
  }, []);

  const openSidebar = useCallback(() => {
    playClick("open");
    setJustOpened(true);
    setMode("sidebar");
  }, [playClick, setMode]);

  const closeSidebar = useCallback(() => {
    playClick("close");
    setJustOpened(false);
    setMode("open");
  }, [playClick, setMode]);

  // "[" toggles the sidebar when no input is focused; Escape closes it.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || !!target?.isContentEditable;
      if (typing) return;
      if (e.key === "[") {
        e.preventDefault();
        if (mode === "sidebar") closeSidebar();
        else openSidebar();
      } else if (e.key === "Escape" && mode === "sidebar") {
        closeSidebar();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, openSidebar, closeSidebar]);

  const scrollToSection = useCallback(
    (anchor: string) => {
      playClick("nav");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(anchor)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    },
    [playClick],
  );

  const total = projects.length;
  const nextIndex = (index + 1) % total;
  const nextProject = projects[nextIndex];
  const nextTitle = locale === "es" ? nextProject.title.es || nextProject.title.en : nextProject.title.en;
  const allProjectsLabel = useMemo(
    () => t.work.allProjectsCount.replace("{n}", String(total)),
    [t.work.allProjectsCount, total],
  );

  const showMobile = isMobile;
  const showSidebar = mode === "sidebar";

  return (
    <div className={s.root} data-mode={mode}>
      {!showMobile ? (
        <header className={s.header}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {!showSidebar ? (
              <>
                <button
                  type="button"
                  className={s.ib}
                  onClick={openSidebar}
                  aria-label={t.work.showSidebarLabel}
                  aria-expanded="false"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 5v14" />
                  </svg>
                </button>
                <Link href="/work" onClick={onNav} className={s.allWork}>
                  {t.work.allWorkBack}
                </Link>
              </>
            ) : null}
          </div>
          <PrefsPill />
        </header>
      ) : (
        <div className={s.mobileBar}>
          <Link href="/work" onClick={onNav} className={s.ib} aria-label={t.work.allWorkBack}>
            ←
          </Link>
          <span className={s.mobileSection}>{sections.find((x) => x.anchor === active)?.label}</span>
          <button
            type="button"
            className={s.ib}
            onClick={showSidebar ? closeSidebar : openSidebar}
            aria-label={showSidebar ? t.work.hideSidebarLabel : t.work.showSidebarLabel}
            aria-expanded={showSidebar}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 5v14" />
            </svg>
          </button>
        </div>
      )}

      {!showMobile && !showSidebar ? (
        <>
          <SectionRail sections={sections} active={active} onSelect={scrollToSection} onPageLabel={t.work.onPageLabel} />
          <NextProjectTab
            project={nextProject}
            index={nextIndex}
            total={total}
            title={nextTitle}
            nextLabel={t.work.nextProjectLabel}
            allProjectsLabel={allProjectsLabel}
            onOpenSidebar={openSidebar}
          />
        </>
      ) : null}

      {showSidebar ? (
        <ProjectSidebar
          animateIn={justOpened}
          projects={projects}
          currentIndex={index}
          locale={locale}
          sections={sections}
          activeSection={active}
          onSelectSection={scrollToSection}
          onClose={closeSidebar}
          onNav={onNav}
          projectsLabel={t.work.projectsLabel}
          allWorkBackLabel={t.work.allWorkBack}
          hideSidebarLabel={t.work.hideSidebarLabel}
          prevLabel={t.work.prevProjectLabel}
          nextLabel={t.work.nextProjectLabel}
        />
      ) : null}

      <div className={s.content}>{children}</div>
    </div>
  );
}
