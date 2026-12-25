import type { Metadata } from "next";
import Script from "next/script";
import { Archivo, JetBrains_Mono, Inter_Tight, Silkscreen } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { SoundProvider } from "@/components/providers/sound-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { CursorProvider } from "@/components/providers/cursor-provider";
import { AuroraField } from "@/components/chrome/aurora-field";
import { LINKS } from "@/lib/data/links";
import { HOME_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { ChromeBar } from "@/components/chrome/chrome-bar";
import { MainShell } from "@/components/chrome/main-shell";
import { MobileNavBubbles } from "@/components/chrome/mobile-nav-bubbles";
import { StartupAnimation } from "@/components/chrome/startup-animation";
import { NavDirection } from "@/components/chrome/nav-direction";
import { CardTilt } from "@/components/chrome/card-tilt";
import { PROJECTS } from "@/lib/data/projects";
import { ILLUSTRATIONS } from "@/lib/data/illustrations";
import { SwitchEyeProvider } from "@/components/hub/switch-eye";

// Archivo as a variable font (wdth + wght axes live) — the kinetic type
// animates font-variation-settings, not size. JetBrains Mono is the
// terminal / meta face.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

// Used for the About page's magazine-cover hero (800) and, since the
// theme system, as the mint/dark themes' display font for the
// hub name, nav pills, etc. (--disp/--hlfont) — hence the wider weight
// range now.
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter-tight",
  display: "swap",
});

// Mint theme's highlight-letter font (--hlfont), used nowhere else.
const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-silkscreen",
  display: "swap",
});

// Defaults for pages that don't set their own (the private tools, 404).
// Public pages use pageMetadata() from src/lib/seo.ts.
export const metadata: Metadata = {
  // Link previews (Discord, Slack, iMessage, X…) need absolute image
  // URLs; this turns relative paths into https://www.macdmrk.dev/… on
  // every deployment, not the preview deployment's own URL.
  metadataBase: new URL(LINKS.site),
  title: SITE_NAME,
  description: HOME_DESCRIPTION,
  icons: {
    // Per-theme favicon swap (see chrome-bar.tsx) overrides this at
    // runtime — this is just the SSR default, matching defaultTheme.
    icon: "/logo-dark.png",
  },
};

// The once-per-tab intro (chrome/startup-animation.tsx). Set to false to
// turn it off.
const SHOW_INTRO = true;

// The whole site is one fixed-viewport shell: an aurora field behind, a
// glass chrome bar on top, and a "stage" that each route slides into
// (see "Page transitions" in globals.css). Below ~900px the stage
// scrolls and the pill nav is replaced by MobileNavBubbles.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`no-js ${archivo.variable} ${jetBrainsMono.variable} ${interTight.variable} ${silkscreen.variable}`}
    >
      <head>
        {/* A removed theme may still be saved in a visitor's browser: reset
            it to dark before next-themes reads it (its own script runs
            early in <body>, so this has to sit in <head>). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="aurora")localStorage.setItem("theme","dark")}catch(e){}`,
          }}
        />
      </head>
      <body>
        {/* Runs before paint: drop the no-js guard. If the startup intro
            already played this tab session, hide it via CSS now so repeat
            navigations never flash it (the component also checks, this
            just wins the race). Otherwise mark it open, which holds the
            page's pop-in until the visitor enters. Adding ?intro to the
            address plays it again. */}
        <Script id="startup-check" strategy="beforeInteractive">
          {`var root = document.documentElement;
            root.classList.remove("no-js");
            try {
              if (/[?&]intro(=|&|$)/.test(location.search)) sessionStorage.removeItem("mb-booted");
              if (sessionStorage.getItem("mb-booted")) root.classList.add("mb-skip-startup");
              else if (${SHOW_INTRO} && !matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("intro-open");
            } catch (e) {}`}
        </Script>
        <ThemeProvider
          attribute={["class", "data-theme"]}
          themes={["dark", "mint", "electric"]}
          defaultTheme="dark"
        >
          <SoundProvider>
            <LocaleProvider>
              <CursorProvider>
                <SwitchEyeProvider>
                  <div className="relative flex h-dvh w-screen flex-col overflow-hidden">
                    <AuroraField />
                    <ChromeBar />
                    <MainShell>{children}</MainShell>
                    <MobileNavBubbles />
                  </div>
                  <CardTilt />
                  <NavDirection
                    projects={PROJECTS.map((p) => p.slug)}
                    gallery={ILLUSTRATIONS.map((i) => i.slug)}
                  />
                  {SHOW_INTRO ? <StartupAnimation projects={PROJECTS.length} /> : null}
                </SwitchEyeProvider>
              </CursorProvider>
            </LocaleProvider>
          </SoundProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
