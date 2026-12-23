"use client";

import { useEffect } from "react";
import ui from "@/components/ui/ui.module.css";

// Clickable cards (Card with `interactive`) lean slightly toward the
// pointer, and a soft accent glow follows it across the card. One
// listener for the whole site; this only writes --tilt-x/-y and
// --glow-x/-y on the card under the pointer, and the look is in
// ui.module.css (.interactive). Only with a mouse or trackpad, and not
// when the visitor asks for reduced motion.
const MAX_DEG = 3;

export function CardTilt() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    let current: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent | null = null;

    const reset = (card: HTMLElement) => {
      for (const name of ["--tilt-x", "--tilt-y", "--glow-x", "--glow-y"]) card.style.removeProperty(name);
    };

    const update = () => {
      frame = 0;
      const target = last?.target;
      const card = target instanceof Element ? target.closest<HTMLElement>(`.${ui.interactive}`) : null;
      if (current && current !== card) reset(current);
      current = card;
      if (!card || !last) return;
      const box = card.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (last.clientX - box.left) / box.width));
      const y = Math.min(1, Math.max(0, (last.clientY - box.top) / box.height));
      card.style.setProperty("--tilt-x", `${((0.5 - y) * 2 * MAX_DEG).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${((x - 0.5) * 2 * MAX_DEG).toFixed(2)}deg`);
      card.style.setProperty("--glow-x", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--glow-y", `${(y * 100).toFixed(1)}%`);
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeave = () => {
      if (current) reset(current);
      current = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);

  return null;
}
