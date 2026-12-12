import type { Metadata } from "next";
import Script from "next/script";
import { Archivo, JetBrains_Mono, Inter_Tight, Silkscreen } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { SoundProvider } from "@/components/providers/sound-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { CursorProvider } from "@/components/providers/cursor-provider";
import { AuroraField } from "@/components/chrome/aurora-field";
import { ChromeBar } from "@/components/chrome/chrome-bar";
import { MainShell } from "@/components/chrome/main-shell";
import { MobileNavBubbles } from "@/components/chrome/mobile-nav-bubbles";
import { CopyrightMark } from "@/components/chrome/copyright-mark";
import { StartupAnimation } from "@/components/chrome/startup-animation";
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

const SITE_TITLE = "MACDMRK";
const SITE_DESCRIPTION = "Marco Bosquez — Software Engineer & Hobbyist Artist.";

export const metadata: Metadata = {
  // Link previews (Discord, Slack, iMessage, X…) need absolute image
  // URLs; this turns the relative paths below into
  // https://macdmrk.vercel.app/… on every deployment, not the preview
  // deployment's own URL.
  metadataBase: new URL("https://macdmrk.vercel.app"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    // Per-theme favicon swap (see chrome-bar.tsx) overrides this at
    // runtime — this is just the SSR default, matching defaultTheme.
    icon: "/logo-dark.png",
  },
  // The logo as the preview image. "summary" shows it as the small
  // square thumbnail beside the title/description, which suits a round
  // logo better than a full-width banner ("summary_large_image").
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/logo-dark.png", width: 1000, height: 1000, alt: "MACDMRK logo" }],
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/logo-dark.png"],
  },
};

// The whole site is one fixed-viewport shell: an aurora field behind, a
// glass chrome bar on top, and a "stage" that each route renders into
// with a cross-fade. Below ~900px the stage scrolls and the pill nav is
// replaced by MobileNavBubbles.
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
        {/* Runs before paint: drop the no-js guard, and if the startup
            intro already played this tab session, hide it via CSS now so
            repeat navigations never flash it (the component also checks,
            this just wins the race). */}
        <Script id="startup-check" strategy="beforeInteractive">
          {`document.documentElement.classList.remove("no-js");
            try {
              if (sessionStorage.getItem("mb-booted")) {
                document.documentElement.classList.add("mb-skip-startup");
              }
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
                    <CopyrightMark />
                  </div>
                </SwitchEyeProvider>
              </CursorProvider>
            </LocaleProvider>
          </SoundProvider>
        </ThemeProvider>
        <StartupAnimation />
      </body>
    </html>
  );
}
