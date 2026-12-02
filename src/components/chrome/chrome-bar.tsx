"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useSound } from "@/components/providers/sound-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { NAV_ITEMS, isMinimalChromePage } from "@/lib/data/nav";
import { PrefsPill } from "@/components/case-nav/PrefsPill";
import s from "./chrome-bar.module.css";

// The per-theme logo badges (public/macdmrklogo (1/2/3).png, renamed).
// No dedicated aurora asset yet, so it falls back to the dark one — the
// same green reads fine on aurora's navy background; swap this in once
// a fourth variant exists. Also used to drive the favicon (see the
// effect below), so the tab icon matches whichever theme is active.
const LOGO_BY_THEME: Record<string, string> = {
  dark: "/logo-dark.png",
  mint: "/logo-mint.png",
  aurora: "/logo-dark.png",
  electric: "/logo-electric.png",
};

// Flat (not glass/blurred) — the case-nav aesthetic (src/components/
// case-nav) is the site's default chrome look going forward: a plain
// themed fill plus a border, no backdrop blur. "glass" is kept as a
// Tailwind utility for other surfaces that still want it (error pages,
// gallery cards, …) — this bar just stopped using it.
const CAPSULE = "flex items-center gap-1.5 rounded-[14px] border border-line px-2.5 py-1.5 sm:gap-2.5 sm:px-3.5 sm:py-2 [background:var(--bg)]";

// The one bar on top of every view: identity capsule (left), the nav
// pill group (centre, desktop only), and a status capsule + the shared
// PrefsPill controls (right — clock, theme, mute, language). A
// project's own page (/work/<slug>) has no bar at all here —
// src/components/case-nav owns its whole nav (rail/tab/sidebar + its
// own PrefsPill) directly on that page instead.
export function ChromeBar() {
  const pathname = usePathname();
  const reduced = isMinimalChromePage(pathname);
  // /lift is tight on mobile vertical space — the logo and status
  // capsule just eat room there and have nowhere useful to go, so the
  // whole bar is dropped below md; desktop keeps it as-is.
  const hiddenOnMobile = pathname === "/lift";
  const projectPage = /^\/work\/[^/]+$/.test(pathname);
  const { playClick } = useSound();
  const { t } = useLocale();
  const { resolvedTheme } = useTheme();

  // Clock and the theme-driven logo/favicon both depend on client-only
  // state, so render neutral until mounted to avoid a hydration
  // mismatch.
  const [mounted, setMounted] = useState(false);
  const [clock, setClock] = useState("");
  useEffect(() => {
    setMounted(true);
    const tick = () =>
      setClock(
        new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
      );
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);

  const theme = mounted ? resolvedTheme ?? "dark" : "dark";
  const logoSrc = LOGO_BY_THEME[theme] ?? LOGO_BY_THEME.dark;

  // Keeps the browser tab icon in sync with the in-app theme — a plain
  // <link rel="icon"> in metadata can't react to a client-side toggle
  // like this one (it's not tied to the OS/media-query light-dark
  // switch), so it's updated by hand here instead.
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = logoSrc;
  }, [logoSrc]);

  if (projectPage) return null;

  // Left — identity. Simple squash on press; honk still plays its
  // sound, it just doesn't have an open-mouth pose for this mark.
  const logo = (
      <Link
        href="/"
        onClick={() => playClick("honk")}
        aria-label="Home"
        className="flex shrink-0 items-center active:scale-90"
        style={{ transition: "transform .2s cubic-bezier(.34,1.56,.64,1)" }}
      >
        <Image
          src={logoSrc}
          alt=""
          width={44}
          height={44}
          unoptimized
          priority
          className="h-9 w-9 rounded-full sm:h-11 sm:w-11"
        />
      </Link>
  );

  // Right — status (open to work + clock) and the shared PrefsPill
  // controls (theme/mute/lang — same component case-nav uses). Font
  // size cascades from the wrapper (not set per-span) so the
  // aurora-only statusPill override below still reaches it.
  const status = (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <div className={`${CAPSULE} ${s.statusPill}`}>
        <span className="animate-pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        <span className="hidden font-mono whitespace-nowrap text-accent sm:inline">
          {t.chrome.openToWork}
        </span>
        <span className="font-mono whitespace-nowrap text-muted tabular-nums">
          {mounted ? clock : "--:--"}
        </span>
      </div>
      <PrefsPill />
    </div>
  );

  return (
    <div
      id="site-chrome-bar"
      className={`relative z-[5] ${hiddenOnMobile ? "hidden md:flex" : "flex"} shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 md:px-[26px] md:py-4`}
    >
      {logo}

      {/* Centre — nav pills (desktop; mobile uses MobileNavBubbles).
          Dropped entirely on a project's own page — reduced chrome. */}
      <nav
        aria-label="Primary"
        className={`${reduced ? "hidden" : "hidden md:flex"} ${s.navCard} items-center border border-line-soft [background:var(--bg)]`}
      >
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => playClick("nav")}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center justify-center rounded-[10px] transition-[color,font-variation-settings] duration-200 ${s.pill}`}
              style={{
                color: active ? "var(--bg)" : "var(--dim)",
                fontVariationSettings: active
                  ? "'wdth' 118, 'wght' 750"
                  : "'wdth' 88, 'wght' 500",
              }}
              onMouseEnter={(e) => {
                if (active) return;
                e.currentTarget.style.color = "var(--accent)";
                e.currentTarget.style.fontVariationSettings = "'wdth' 118, 'wght' 750";
              }}
              onMouseLeave={(e) => {
                if (active) return;
                e.currentTarget.style.color = "var(--dim)";
                e.currentTarget.style.fontVariationSettings = "'wdth' 88, 'wght' 500";
              }}
            >
              {/* The pill itself — travels between items via a shared
                  layoutId instead of just appearing on the new one.
                  No negative z-index: the Link has `relative` but no
                  z-index of its own, so it doesn't form a stacking
                  context — a negative value on this span would escape
                  it entirely and land behind unrelated page content.
                  Plain DOM order + a positive z-index on the label
                  keeps the pill reliably behind the text instead. */}
              {active && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="absolute inset-0 rounded-[10px] bg-accent"
                  transition={{ type: "spring", stiffness: 520, damping: 38 }}
                />
              )}
              <span className="relative z-10">{t.nav[item.key].toLowerCase()}</span>
            </Link>
          );
        })}
      </nav>

      {status}
    </div>
  );
}
