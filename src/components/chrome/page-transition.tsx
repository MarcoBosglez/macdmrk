"use client";

import { ViewTransition, useLayoutEffect, type RefObject } from "react";
import ui from "@/components/ui/ui.module.css";

// Wraps a page's content so it slides in and out on navigation. Next
// runs route changes as React transitions, so React hands them to the
// browser's View Transitions API; this only names the two moments. Which
// way it slides comes from <html data-nav-dir> (nav-direction.tsx), and
// the motion itself is in globals.css under "Page transitions".
// default="none": updates inside a page never animate the whole page.
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}

/** The view transition name shared by a project's card and its page header, so one grows into the other. */
export function coverTransitionName(slug: string) {
  return `cover-${slug.replace(/[^a-z0-9_-]/gi, "-")}`;
}

let firstPage = true;

/**
 * Pops a page's cards in one after another when it arrives (see "Pop-in"
 * in globals.css). Runs as the page is put in, before the browser takes
 * its picture of the new page, so they start hidden and the swipe brings
 * them in already moving. Only what's on screen pops: further down,
 * case-study sections rise in on scroll instead (.reveal).
 *
 * What pops: shared Cards, the hub's blocks ([data-hub]) and anything
 * marked [data-pop-target]; never one inside another.
 *
 * The first page of a visit is already showing when this runs, so popping
 * it would make it vanish and come back. It only pops when the intro
 * still covers it (<html class="intro-open">, which keeps the animations
 * paused until the visitor enters), timed to the intro lifting away.
 */
export function usePopIn(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    const initial = firstPage;
    firstPage = false;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const intro = initial && document.documentElement.classList.contains("intro-open");
    if (initial && !intro) return;

    const found = [...root.querySelectorAll<HTMLElement>(`.${ui.card}, [data-hub], [data-pop-target]`)];
    const height = window.innerHeight;
    const onScreen = found
      .filter((el) => !el.classList.contains("reveal") && !found.some((other) => other !== el && other.contains(el)))
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0 && box.top < height && box.bottom > 0)
      .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left);

    root.style.setProperty("--pop-base", intro ? "250ms" : "90ms");
    onScreen.forEach(({ el }, i) => {
      el.style.setProperty("--pop-i", String(Math.min(i, 10)));
      el.dataset.pop = "";
    });
  }, [ref]);
}
