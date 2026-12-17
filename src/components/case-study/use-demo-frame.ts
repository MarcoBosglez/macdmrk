"use client";

// The link between a page and a demo in an <iframe> from /public.
//
// With `channel`, the site's light/dark choice goes into the frame's URL
// and later switches are sent as a message of that type; the demo says
// "<channel>:ready" when it loads. Anything else the demo sends arrives
// in `onMessage`. The frame should only render once `mounted` is true, so
// that URL is already right on first load, with no flash of the wrong
// theme and no hydration mismatch.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const noSubscribe = () => () => {};

export function useDemoFrame(src: string, channel?: string, onMessage?: (data: { type: string }) => void) {
  const { resolvedTheme } = useTheme();
  const frameRef = useRef<HTMLIFrameElement>(null);
  // false while rendering on the server and hydrating, true after.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);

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
    function listen(e: MessageEvent) {
      if (e.source !== frameRef.current?.contentWindow || e.origin !== window.location.origin) return;
      if (!e.data || typeof e.data !== "object") return;
      if (e.data.type === `${channel}:ready`) send({ theme });
      else onMessage?.(e.data);
    }
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [channel, send, theme, onMessage]);

  const frameSrc = channel ? `${src}${src.includes("?") ? "&" : "?"}theme=${initialTheme}` : src;
  return { frameRef, mounted, send, frameSrc };
}
