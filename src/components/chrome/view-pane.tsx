"use client";

import { useRef } from "react";
import { PageTransition, usePopIn } from "@/components/chrome/page-transition";
import { SiteFooter } from "@/components/chrome/site-footer";

// The frame every route renders into: a column that slides in on
// navigation (PageTransition; no fade of its own, or it would play again
// after the slide). `center` vertically centres the content while it
// fits, then falls back to top-aligned + scroll (the `my-auto` trick:
// `justify-center` would clip the overflowing top).
//
// The © footer comes right after the content, the same gap below it as
// on the hub, so it moves with the page and never lands on top of
// anything. The hub passes `footer={false}`: it has its own footer with
// the private-tools link (hub-footer.tsx).
export function ViewPane({
  center = true,
  footer = true,
  children,
}: {
  center?: boolean;
  footer?: boolean;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  usePopIn(root);

  return (
    <PageTransition>
    <div ref={root} className="flex min-h-full flex-col items-center py-1.5 md:h-full">
      <div className="flex w-full min-h-0 flex-1 flex-col items-center md:overflow-y-auto">
        <div className={`flex w-full flex-col items-center gap-[var(--gap)] ${center ? "my-auto" : "flex-1"}`}>
          {children}
          {footer ? <SiteFooter /> : null}
        </div>
      </div>
    </div>
    </PageTransition>
  );
}
