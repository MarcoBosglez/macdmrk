"use client";

// A set of images shown one at a time, with previous/next buttons and a
// counter, so ten slides take the height of one. Every image sits in the
// same `aspect` box, so the page doesn't move when you change slides.
// Each one opens full size on click, same as a figure.

import { useState } from "react";
import Image from "next/image";
import { Enlargeable } from "@/components/work/project-figure";

const MUTED = "var(--ink2)";
const AMBER = "var(--amber)";
const MONO = "var(--font-jetbrains-mono, ui-monospace, monospace)";
const PAGER_BUTTON =
  "flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-line-hot disabled:cursor-default disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--acc)]";

export function ProjectSlides({
  items,
  title,
  aspect,
  prevLabel,
  nextLabel,
  enlargeLabel,
  closeLabel,
}: {
  items: { src: string; caption: string }[];
  title: string;
  aspect: string;
  prevLabel: string;
  nextLabel: string;
  enlargeLabel: string;
  closeLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const current = items[index];
  if (!current) return null;

  return (
    <figure className="flex w-full flex-col gap-2" role="group" aria-label={title}>
      <Enlargeable
        src={current.src}
        alt={current.caption}
        enlargeLabel={enlargeLabel}
        closeLabel={closeLabel}
        className="rounded-[14px]"
        style={{ aspectRatio: aspect, background: "#fff" }}
      >
        {/* Keyed so the old image is gone while the next one loads,
            instead of sitting above the new caption. */}
        <Image
          key={current.src}
          src={current.src}
          alt={current.caption}
          fill
          sizes="(max-width: 900px) 100vw, 1000px"
          className="object-contain"
        />
      </Enlargeable>

      <figcaption className="flex items-start gap-3 text-[12px] leading-relaxed" style={{ fontFamily: MONO, color: MUTED }}>
        <span className="flex-1 pt-1.5" aria-live="polite">
          <span style={{ color: AMBER }}>
            {index + 1} / {items.length}
          </span>{" "}
          — {current.caption}
        </span>
        <span className="flex shrink-0 gap-1.5">
          <button
            type="button"
            aria-label={prevLabel}
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
            className={PAGER_BUTTON}
          >
            ←
          </button>
          <button
            type="button"
            aria-label={nextLabel}
            disabled={index === items.length - 1}
            onClick={() => setIndex(index + 1)}
            className={PAGER_BUTTON}
          >
            →
          </button>
        </span>
      </figcaption>
    </figure>
  );
}
