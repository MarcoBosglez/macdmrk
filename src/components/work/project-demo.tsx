"use client";

// A live demo page in a frame, sized one of two ways:
//  - `aspect` set (any site, e.g. GitHub Pages): the frame keeps that
//    shape at full width, like a video.
//  - no `aspect` (a page from /public, same origin only): the frame is
//    exactly as tall as the page's content, so there's no scrollbar
//    inside it and no empty space under it.
//
// With `channel` (same-origin demos that support it), the frame follows
// the site's light/dark theme; see case-study/use-demo-frame.ts.

import { useEffect, useRef, useState } from "react";
import { useDemoFrame } from "@/components/case-study/use-demo-frame";

const BORDER = "var(--line)";
const MUTED = "var(--ink2)";
const MONO = "var(--font-jetbrains-mono, ui-monospace, monospace)";

export function ProjectDemo({
  src,
  title,
  channel,
  aspect,
  allow,
  height = 620,
  caption,
}: {
  src: string;
  title: string;
  channel?: string;
  aspect?: string;
  allow?: string;
  height?: number;
  caption?: string;
}) {
  const { frameRef, mounted, frameSrc } = useDemoFrame(src, channel);
  const observerRef = useRef<ResizeObserver | null>(null);
  const [frameHeight, setFrameHeight] = useState(height);

  useEffect(() => () => observerRef.current?.disconnect(), []);

  // Same origin, so the frame's body can be measured directly. The body
  // (unlike the page's scroll height) is never stretched to the frame's
  // own height, so the frame can shrink as well as grow.
  const fitToContent = () => {
    observerRef.current?.disconnect();
    const body = frameRef.current?.contentDocument?.body;
    if (!body) return;
    const measure = () => setFrameHeight(Math.ceil(body.getBoundingClientRect().height));
    observerRef.current = new ResizeObserver(measure);
    observerRef.current.observe(body);
    measure();
  };

  return (
    <figure className="flex flex-col gap-2">
      <div
        className="relative overflow-hidden rounded-[14px] border"
        style={{
          borderColor: BORDER,
          background: "var(--tbg)",
          // content-box: the 1px border sits outside the measured height,
          // so the fitted frame doesn't lose 2px off the bottom.
          ...(aspect ? { aspectRatio: aspect } : { height: frameHeight, boxSizing: "content-box" }),
        }}
      >
        {mounted ? (
          <iframe
            ref={frameRef}
            src={frameSrc}
            title={title}
            allow={allow}
            loading="lazy"
            scrolling={aspect ? undefined : "no"}
            onLoad={aspect ? undefined : fitToContent}
            className="absolute inset-0 block h-full w-full"
            style={{ border: 0 }}
          />
        ) : null}
      </div>
      {caption ? (
        <figcaption className="text-[12px]" style={{ fontFamily: MONO, color: MUTED }}>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
