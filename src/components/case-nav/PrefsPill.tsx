"use client";

// Theme / sound / language controls — the single shared control group
// now used both by the case-study nav and the main site chrome bar
// (same hooks, same handlers, same hardcoded theme/sound aria-labels —
// those were never run through the dictionary either), styled as the
// reference's flat, bordered 38×38 button pill rather than each place
// hand-rolling its own small capsule.

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Volume2, VolumeX, Sun, Moon } from "lucide-react";
import { useSound } from "@/components/providers/sound-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { useSwitchEye } from "@/components/hub/switch-eye";
import { IconTooltip } from "@/components/chrome/icon-tooltip";
import s from "./case-nav.module.css";

export function PrefsPill() {
  const { muted, toggleMute, playClick } = useSound();
  const { locale, setLocale } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const { reset: resetEyes } = useSwitchEye();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isLight = mounted && resolvedTheme === "electric";
  function handleThemeToggle() {
    const next = isLight ? "dark" : "electric";
    playClick(next === "electric" ? "themeLight" : "themeDark");
    resetEyes();
    setTheme(next);
  }

  return (
    <div className={s.pill}>
      <button
        type="button"
        className={s.ib}
        onClick={handleThemeToggle}
        aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      >
        <span className="relative flex h-4 w-4 items-center justify-center">
          <Moon className="absolute h-4 w-4 transition-opacity duration-200" style={{ opacity: isLight ? 0 : 1 }} />
          <Sun className="absolute h-4 w-4 transition-opacity duration-200" style={{ opacity: isLight ? 1 : 0 }} />
        </span>
      </button>

      <button
        type="button"
        className={s.ib}
        onClick={() => {
          playClick(muted ? "unmute" : "mute");
          toggleMute();
        }}
        aria-label={muted ? "Unmute" : "Mute"}
        aria-pressed={!muted}
      >
        <span className="relative flex h-4 w-4 items-center justify-center">
          <Volume2 className="absolute h-4 w-4 transition-opacity duration-200" style={{ opacity: muted ? 0 : 1 }} />
          <VolumeX className="absolute h-4 w-4 transition-opacity duration-200" style={{ opacity: muted ? 1 : 0 }} />
        </span>
      </button>

      <button
        type="button"
        className={s.ib}
        onClick={() => {
          playClick("toggle");
          setLocale(locale === "en" ? "es" : "en");
        }}
        aria-label={`Switch language to ${locale === "en" ? "Español" : "English"}`}
        style={{ fontFamily: "var(--font-jetbrains-mono, 'JetBrains Mono', monospace)" }}
      >
        {locale === "en" ? "ES" : "EN"}
      </button>
    </div>
  );
}
