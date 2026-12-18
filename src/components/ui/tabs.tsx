"use client";

// A row of buttons where one is selected. Plain buttons with
// aria-pressed; when one has focus, ← and → move to the next one and
// select it.
//
// look: "segmented" (one bar, the selected tab filled; the default) or
// "options" (separate small pill buttons that wrap). className and
// buttonClassName replace the look for a one-off, like the figure
// switch that sits on a white figure.

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { useSound } from "@/components/providers/sound-provider";
import { buttonClass } from "./button";
import s from "./ui.module.css";

/** For the onKeyDown of any group of buttons. */
export function moveWithArrows(e: KeyboardEvent<HTMLElement>) {
  const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!by) return;
  const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (at < 0) return;
  e.preventDefault();
  const next = buttons[(at + by + buttons.length) % buttons.length];
  next.focus();
  next.click();
}

export function Tabs({
  label,
  items,
  value,
  onChange,
  disabled,
  look = "segmented",
  className,
  buttonClassName,
}: {
  /** What the group is, for screen readers. */
  label: string;
  items: ReactNode[];
  value: number;
  onChange: (index: number) => void;
  disabled?: boolean;
  look?: "segmented" | "options";
  className?: string;
  buttonClassName?: string;
}) {
  const { playClick } = useSound();
  const row = useRef<HTMLDivElement>(null);

  // On a phone the row scrolls sideways: keep the selected one in view.
  // Moves only the row itself, never the page.
  useEffect(() => {
    const el = row.current;
    const on = el?.children[value] as HTMLElement | undefined;
    if (!el || !on || el.scrollWidth <= el.clientWidth) return;
    const shift = on.getBoundingClientRect().left - el.getBoundingClientRect().left;
    el.scrollLeft += shift - (el.clientWidth - on.offsetWidth) / 2;
  }, [value]);

  const rowClass = className ?? (look === "options" ? s.options : s.segmented);
  const itemClass = buttonClassName ?? (look === "options" ? buttonClass({ size: "sm" }) : undefined);

  return (
    <div ref={row} role="group" aria-label={label} className={rowClass} onKeyDown={moveWithArrows}>
      {items.map((item, i) => (
        <button
          key={i}
          type="button"
          className={itemClass}
          aria-pressed={i === value}
          disabled={disabled}
          onClick={() => {
            playClick("toggle");
            onChange(i);
          }}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
