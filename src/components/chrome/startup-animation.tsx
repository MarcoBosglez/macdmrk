"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/providers/locale-provider";
import { cardClass } from "@/components/ui";

// The once-per-tab intro: a small terminal types a start command, prints
// a few facts about the site and the page being opened, then shrinks
// away while a circle opens from the middle of the screen onto the page.
// The timing is all CSS (.startup-* in globals.css); this component
// decides whether to play and unmounts the veil when it's done.
const KEY = "mb-booted";
const DURATION_MS = 1450;
const COMMAND = "macdmrk --start";
/** When each output line shows up, in ms (the command types from 160 to 460). */
const LINE_AT = [520, 590, 660];

export function StartupAnimation({ projects, gallery }: { projects: number; gallery: number }) {
  const [done, setDone] = useState(false);
  const pathname = usePathname();
  const { t } = useLocale();

  useEffect(() => {
    let alreadyBooted = false;
    try {
      alreadyBooted = sessionStorage.getItem(KEY) === "1";
      if (!alreadyBooted) sessionStorage.setItem(KEY, "1");
    } catch {
      // storage blocked: treat as a first visit
    }
    const timer = setTimeout(() => setDone(true), alreadyBooted ? 0 : DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  if (done) return null;

  const lines: [string, string][] = [
    [t.startup.projects, String(projects)],
    [t.startup.gallery, String(gallery)],
    [t.startup.opening, pathname],
  ];

  return (
    <div className="startup-veil" aria-hidden="true">
      <div className={cardClass({}, "startup-term")}>
        <div className="startup-term__line">
          <span className="startup-term__prompt">&gt;</span>
          <span className="startup-term__command" style={{ "--chars": COMMAND.length } as React.CSSProperties}>
            {COMMAND}
          </span>
          <span className="startup-term__cursor animate-blink">▌</span>
        </div>
        {lines.map(([label, value], i) => (
          <div key={label} className="startup-term__line startup-term__out" style={{ animationDelay: `${LINE_AT[i]}ms` }}>
            <span className="startup-term__label">{label}</span>
            <span className="startup-term__value">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
