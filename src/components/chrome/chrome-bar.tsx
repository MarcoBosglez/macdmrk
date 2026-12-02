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
        className={`flex shrink-0 items-center active:scale-90 ${s.logoLink}`}
        style={{ transition: "transform .2s cubic-bezier(.34,1.56,.64,1)" }}
      >
        <Image
          src={logoSrc}
          alt=""
          width={44}
          height={44}
          unoptimized
          priority
          className={s.logo}
        />
      </Link>
  );

  // Right — ONE pill: status (open to work + clock), a divider, then the
  // shared PrefsPill controls (theme/mute/lang — same component case-nav
  // uses, rendered inline as 34px round buttons). Font size cascades
  // from the pill so the aurora-only override still reaches it.
  const status = (
    <div className={s.statusPill}>
      <span className="animate-pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
      <span className="hidden text-accent sm:inline">{t.chrome.openToWork}</span>
      <span className="text-muted tabular-nums">{mounted ? clock : "--:--"}</span>
      <span className={s.divider} aria-hidden="true" />
      <PrefsPill className={s.prefs} buttonClassName={s.ib} />
    </div>
  );

  return (
    <div id="site-chrome-bar" className={`relative z-[5] shrink-0 ${s.bar} ${hiddenOnMobile ? s.hideMobile : ""}`}>
      {logo}

      {/* Centre — nav pills (desktop; mobile uses MobileNavBubbles).
          Dropped entirely on a project's own page — reduced chrome. An
          empty cell keeps the grid's centre column when it's hidden. */}
      <nav
        aria-label="Primary"
        className={`${reduced ? "hidden" : "hidden md:flex"} ${s.navCard} items-center`}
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
              className={`relative flex items-center justify-center transition-colors duration-200 ${s.pill} ${active ? s.pillActive : ""}`}
              style={{ color: active ? "var(--accink)" : "var(--dim)" }}
              onMouseEnter={(e) => {
                if (!active) e.currentTarget.style.color = "var(--accent)";
              }}
              onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.color = "var(--dim)";
              }}
            >
              {/* The filled pill travels between items via a shared
                  layoutId. No negative z-index: the Link has no z-index
                  of its own, so a negative one would escape it and land
                  behind unrelated content — DOM order plus z-10 on the
                  label keeps the fill behind the text instead. */}
              {active && (
                <motion.span
                  layoutId="nav-active-pill"
                  className={`absolute inset-0 ${s.pillFill}`}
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
