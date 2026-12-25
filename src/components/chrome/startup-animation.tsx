"use client";

import { useEffect, useState } from "react";
import { Headphones } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";

// The once-per-tab intro (pure CSS, so it runs before the page is
// interactive): a loading log on the left with the current line
// highlighted, a percent counter in the middle that ends on "done", and a
// short intro typing itself out on the right. HOLD_MS after "done" a
// notice that the site uses audio unscrambles in the middle, and
// NOTICE_MS later the screen lifts away. A click or any key lifts it
// straight away.
// <html class="intro-open"> (set before paint in layout.tsx) holds the
// page's pop-in until then.
//
// The styles are .startup-* in globals.css.
const KEY = "mb-booted";
/** How long "done" stays up before the audio notice. */
const HOLD_MS = 600;
/** How long the audio notice stays up before the screen lifts. */
const NOTICE_MS = 2800;
/** Fallback in case the counter's animationend never fires. */
const LOAD_MAX_MS = 6000;
const LEAVE_MS = 1100;
/** Gap between typed letters and when typing starts, in ms (set inline on each letter). */
const TYPE_STEP = 30;
const TYPE_START = 500;

export function StartupAnimation({ projects }: { projects: number }) {
  const [view, setView] = useState<"load" | "notice">("load");
  const [phase, setPhase] = useState<"up" | "leaving" | "done">("up");
  const { t } = useLocale();

  useEffect(() => {
    const root = document.documentElement;
    // Only read here; the flag is saved when the screen lifts. Saving it
    // here broke the intro in development, where React runs every effect
    // twice and the second run found the flag already set.
    let booted = false;
    try {
      booted = sessionStorage.getItem(KEY) === "1";
    } catch {
      // storage blocked: treat as a first visit
    }
    if (booted || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.remove("intro-open");
      const unmount = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(unmount);
    }

    let hold: ReturnType<typeof setTimeout> | undefined;
    let notice: ReturnType<typeof setTimeout> | undefined;
    let unmount: ReturnType<typeof setTimeout> | undefined;
    const leave = () => {
      if (unmount) return;
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        // storage blocked: it plays again next page load
      }
      root.classList.remove("intro-open");
      setPhase("leaving");
      unmount = setTimeout(() => setPhase("done"), LEAVE_MS);
    };
    // The loading animations are CSS and start at first paint, before
    // this runs, so follow the counter rather than a timer of our own.
    const finish = () => {
      clearTimeout(fallback);
      hold ??= setTimeout(() => {
        setView("notice");
        notice = setTimeout(leave, NOTICE_MS);
      }, HOLD_MS);
    };
    const fallback = setTimeout(finish, LOAD_MAX_MS);
    const done = document.querySelector(".startup-count__done");
    const onEnd = (e: Event) => {
      if (e.target === done) finish();
    };
    done?.addEventListener("animationend", onEnd);
    const running = done?.getAnimations() ?? [];
    if (running.length > 0 && running.every((a) => a.playState === "finished")) finish();
    window.addEventListener("pointerdown", leave);
    window.addEventListener("keydown", leave);
    return () => {
      done?.removeEventListener("animationend", onEnd);
      window.removeEventListener("pointerdown", leave);
      window.removeEventListener("keydown", leave);
      clearTimeout(fallback);
      clearTimeout(hold);
      clearTimeout(notice);
      clearTimeout(unmount);
    };
  }, []);

  if (phase === "done") return null;

  const s = t.startup;
  // Six lines: the ticker's keyframes in globals.css move six rows.
  const lines = [
    `// ${s.frontend}`,
    `// ${s.hosting}`,
    `// ${s.chatbot}`,
    `// ${s.model}`,
    `// ${s.projects} · ${projects}`,
    null, // the theme line: its name comes from CSS (.startup-theme)
  ];
  const ticker = (highlight: boolean) => (
    <div className={highlight ? "startup-ticker startup-ticker--hl" : "startup-ticker"} aria-hidden="true">
      <div className="startup-ticker__list">
        {[...lines, ...lines, ...lines].map((line, i) => (
          <div key={i} className="startup-ticker__line">
            <span>{line ?? <>{`// ${s.theme} · `}<span className="startup-theme" /></>}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="startup-veil" data-leaving={phase === "leaving" ? "" : undefined}>
      {view === "notice" ? (
        <div className="startup-notice" role="status">
          <Headphones className="startup-notice__icon" aria-hidden="true" />
          <p className="startup-notice__text">
            <Scramble text={s.audio} />
          </p>
        </div>
      ) : (
        <div className="startup-load" aria-hidden="true">
          <div className="startup-ticker-wrap">
            {ticker(false)}
            {ticker(true)}
          </div>
          <div className="startup-count">
            <span className="startup-count__num">
              ( <span className="startup-pct" /> )
            </span>
            <span className="startup-count__done">( {s.done} )</span>
          </div>
          <p className="startup-about">
            {`// ${s.about}`.split("").map((ch, i) => (
              <span key={i} style={{ animationDelay: `${TYPE_START + i * TYPE_STEP}ms` }}>
                {ch}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}

const NOISE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-_/<>";
const SCRAMBLE_MS = 1200;

/** Text that starts as random characters and settles into the real words, left to right. */
function Scramble({ text }: { text: string }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const done = Math.min(1, (now - start) / SCRAMBLE_MS);
      const settled = Math.floor(done * text.length);
      setShown(
        text
          .split("")
          .map((ch, i) => (i < settled || ch === " " ? ch : NOISE[Math.floor(Math.random() * NOISE.length)]))
          .join(""),
      );
      if (done < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text]);

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}
