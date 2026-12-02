"use client";

import { useId, useState } from "react";

// A small themed label that appears above an icon-only button/link on
// hover or keyboard focus — so a visitor can tell what a bare icon
// does (which social network, that it's a PDF download, etc.) before
// committing to the click. Reads the site's own tokens, so it matches
// whichever theme is active without any extra wiring.
//
// No cloneElement/prop-merging onto the child: a plain wrapping <span>
// already receives mouseenter/mouseleave for a hovered descendant (DOM
// bubbling), and React's onFocus/onBlur are implemented on top of the
// bubbling focusin/focusout events, so they fire here too. The child
// keeps its own aria-label/title as the real accessible name; this is
// a purely visual layer on top.
// `placement="bottom"` is for buttons that sit at the top of the window,
// where a label above them would be cut off by the viewport edge.
export function IconTooltip({
  label,
  children,
  placement = "top",
}: {
  label: string;
  children: React.ReactNode;
  placement?: "top" | "bottom";
}) {
  const [show, setShow] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      <span
        id={tooltipId}
        role="tooltip"
        // A flat, fully-opaque fill (--bg, not --panel) — --panel is a
        // gradient in some themes, which combined with backdrop blur
        // read as a murky "glass" patch rather than a solid label,
        // worst in dark. No blur here: nothing behind it to blur.
        className={`pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 ${placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2"} whitespace-nowrap rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-ink transition-opacity duration-150 [background:var(--bg)] [box-shadow:var(--shadow)]`}
        style={{ opacity: show ? 1 : 0 }}
      >
        {label}
      </span>
    </span>
  );
}
