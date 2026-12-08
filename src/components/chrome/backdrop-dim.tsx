// Dims and softens the aurora + grid behind a page so long text stays
// readable while the background still shows through. Fixed to the
// viewport; the negative z-index keeps it behind the page's own content
// but still inside <main>'s z-[2] stacking context, so it sits above the
// aurora and under the chrome bar. Render it outside any animated
// (transformed) wrapper, or it would be positioned relative to that.
export function BackdropDim() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        background: "color-mix(in srgb, var(--bg) 60%, transparent)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    />
  );
}
