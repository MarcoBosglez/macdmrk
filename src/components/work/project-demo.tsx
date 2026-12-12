"use client";

// A live demo page in a frame, sized one of two ways:
//  - `aspect` set (any site, e.g. GitHub Pages): the frame keeps that
//    shape at full width, like a video.
//  - no `aspect` (a page from /public, same origin only): the frame is
//    exactly as tall as the page's content, so there's no scrollbar
//    inside it and no empty space under it.
//
// With `channel` (same-origin demos that support it), the site's
// light/dark choice goes into the frame's URL and later switches are
// sent as a message of that type; the demo says "<channel>:ready" when
// it loads. The frame only renders after mount so that URL is already
// right on first load, with no flash of the wrong theme and no
// hydration mismatch.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const BORDER = "var(--line)";
const MUTED = "var(--ink2)";
const MONO = "var(--font-jetbrains-mono, ui-monospace, monospace)";
const noSubscribe = () => () => {};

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
  const { resolvedTheme } = useTheme();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const observerRef = useRef<ResizeObserver | null>(null);
  // false while rendering on the server and hydrating, true after.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [frameHeight, setFrameHeight] = useState(height);

  // Same rule as ThemeCoverImage: only "electric" counts as light.
  const theme = resolvedTheme === "electric" ? "light" : "dark";
  // Read once from <html> (next-themes sets it before paint) and never
  // updated, so a theme switch doesn't reload the frame; the effect
  // below sends the new theme as a message instead. Only used once
  // mounted, so the server's "dark" guess never reaches the markup.
  const [initialTheme] = useState(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "electric" ? "light" : "dark",
  );

  const send = useCallback(
    (cmd: Record<string, unknown>) => {
      if (!channel) return;
      frameRef.current?.contentWindow?.postMessage({ ...cmd, type: channel }, window.location.origin);
    },
    [channel],
  );

  useEffect(() => {
    if (mounted) send({ theme });
  }, [mounted, theme, send]);

  useEffect(() => {
    if (!channel) return;
    function onMessage(e: MessageEvent) {
      if (e.source !== frameRef.current?.contentWindow || e.origin !== window.location.origin) return;
      if (e.data && typeof e.data === "object" && e.data.type === `${channel}:ready`) send({ theme });
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [channel, send, theme]);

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

  const frameSrc = channel ? `${src}${src.includes("?") ? "&" : "?"}theme=${initialTheme}` : src;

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
