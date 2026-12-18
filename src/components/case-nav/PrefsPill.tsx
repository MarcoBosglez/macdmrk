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
import { buttonClass } from "@/components/ui";
import s from "./case-nav.module.css";

// `className` / `buttonClassName` let a host restyle the group (the
// chrome bar folds these buttons into its own status pill); left out,
// it renders as the case-nav's own bordered pill.
export function PrefsPill({ className = s.pill, buttonClassName = buttonClass({ variant: "ghost", size: "sm", icon: true }) }: { className?: string; buttonClassName?: string } = {}) {
  const { muted, toggleMute, playClick } = useSound();
  const { locale, setLocale } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const { reset: resetEyes } = useSwitchEye();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // One-shot flash-ring on each lang click — keyed so remounting it
  // replays the animation instead of looping.
  const [langPulse, setLangPulse] = useState(0);

  const isLight = mounted && resolvedTheme === "electric";
  function handleThemeToggle() {
    const next = isLight ? "dark" : "electric";
    playClick(next === "electric" ? "themeLight" : "themeDark");
    resetEyes();
    setTheme(next);
  }

  return (
    <div className={className}>
      <IconTooltip placement="bottom" label={isLight ? "Switch to dark theme" : "Switch to light theme"}>
        <button
          type="button"
          className={buttonClassName}
          onClick={handleThemeToggle}
          aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
        >
          <span className="relative flex h-4 w-4 items-center justify-center">
            <Moon className="absolute h-4 w-4 transition-opacity duration-200" style={{ opacity: isLight ? 0 : 1 }} />
            <Sun className="absolute h-4 w-4 transition-opacity duration-200" style={{ opacity: isLight ? 1 : 0 }} />
          </span>
        </button>
      </IconTooltip>

      <IconTooltip placement="bottom" label={muted ? "Unmute" : "Mute"}>
        <button
          type="button"
          className={buttonClassName}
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
      </IconTooltip>

      <IconTooltip placement="bottom" label={locale === "en" ? "Cambiar a español" : "Switch to English"}>
        <button
          type="button"
          className={`relative isolate overflow-hidden ${buttonClassName}`}
          onClick={() => {
            playClick("toggle");
            setLocale(locale === "en" ? "es" : "en");
            setLangPulse((k) => k + 1);
          }}
          aria-label={`Switch language to ${locale === "en" ? "Español" : "English"}`}
          style={{ fontFamily: "var(--font-jetbrains-mono, 'JetBrains Mono', monospace)" }}
        >
          {langPulse > 0 ? (
            <span
              key={langPulse}
              aria-hidden="true"
              className="animate-flash-pulse absolute inset-0 -z-10 rounded-[inherit] bg-accent opacity-0"
            />
          ) : null}
          {locale === "en" ? "ES" : "EN"}
        </button>
      </IconTooltip>
    </div>
  );
}
