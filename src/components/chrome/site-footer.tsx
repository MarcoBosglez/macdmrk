// The ownership mark at the end of every page, in the page flow (never
// fixed), so it sits under the content instead of on top of it. Same
// look as the hub's footer (hub-footer.tsx), which adds the lock link.
// The actual terms live in /LICENSE.
export function SiteFooter() {
  return (
    <footer className="flex shrink-0 justify-center pb-2 font-mono text-[11px] text-muted">
      © 2026 Marco Bosquez
    </footer>
  );
}
