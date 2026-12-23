"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/data/nav";

// Which way the page slides when the route changes (see "Page
// transitions" in globals.css). Pages are laid out left to right in nav
// order, and a project or gallery piece sits just after its own list, in
// list order. Going right slides the content left ("forward"), going left
// slides it right ("back"), and anything else ("swap") rises in place.
// A move that passes over other sections (hub to about passes work) goes
// on <html data-nav-skip>, so the swipe travels past them.
//
// The direction goes on <html data-nav-dir> before the navigation starts,
// so the view transition's CSS can read it. It's worked out from the two
// paths, so no link has to say which way it goes, and the browser's own
// back and forward buttons get it too.

export type NavOrder = { projects: string[]; gallery: string[] };
type Direction = "forward" | "back" | "swap" | "none";
/** How many sections a move passes over on the way (hub to about passes work): 0 to 3. */
type Move = { dir: Direction; skip: number };

function place(path: string, order: NavOrder): [number, number] {
  const [, first = "", second] = path.split("/");
  const section = NAV_ITEMS.findIndex((item) => item.href === `/${first}`);
  const list = first === "work" ? order.projects : first === "gallery" ? order.gallery : [];
  return [
    section === -1 ? NAV_ITEMS.length : section,
    second ? list.indexOf(decodeURIComponent(second)) : -1,
  ];
}

export function navMove(from: string, to: string, order: NavOrder): Move {
  const [a, ai] = place(from, order);
  const [b, bi] = place(to, order);
  if (a !== b) return { dir: b > a ? "forward" : "back", skip: Math.min(3, Math.abs(b - a) - 1) };
  if (ai === bi) return { dir: "swap", skip: 0 };
  return { dir: bi > ai ? "forward" : "back", skip: 0 };
}

export function NavDirection(order: NavOrder) {
  const pathname = usePathname();
  const last = useRef(pathname);
  const orderRef = useRef(order);

  useEffect(() => {
    last.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const set = ({ dir, skip }: Move) => {
      document.documentElement.dataset.navDir = dir;
      document.documentElement.dataset.navSkip = String(skip);
    };

    // Capture phase, so it runs before next/link starts the navigation.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      set(navMove(window.location.pathname, url.pathname, orderRef.current));
    };

    // Back and forward buttons. When the browser already animated the
    // change itself (a swipe on a phone), don't add a second slide.
    const onPop = (e: PopStateEvent) => {
      const own = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition;
      set(own ? { dir: "none", skip: 0 } : navMove(last.current, window.location.pathname, orderRef.current));
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  return null;
}
