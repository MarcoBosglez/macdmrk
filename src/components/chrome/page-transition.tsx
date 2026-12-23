"use client";

import { ViewTransition } from "react";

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
