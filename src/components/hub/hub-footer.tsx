"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useSound } from "@/components/providers/sound-provider";

// The hub's footer: the ownership mark, a divider, and the entry to the
// private /lift and /meal tools. In the page flow, centred under
// Featured (it used to be two separate fixed corner elements).
export function HubFooter() {
  const { playClick } = useSound();

  return (
    <footer className="flex items-center justify-center gap-3 pb-2 font-mono text-[11px] text-muted">
      <span>© 2026 Marco Bosquez</span>
      <span className="h-4 w-px bg-line" aria-hidden="true" />
      <Link
        href="/lift"
        onClick={() => playClick("nav")}
        aria-label="Private tools"
        title="Private tools"
        className="hub-motion flex h-[30px] w-[30px] items-center justify-center rounded-full border border-line text-muted transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-hot hover:text-accent"
      >
        <Lock className="h-3.5 w-3.5 animate-pulse-dot" style={{ animationDuration: "3s" }} />
      </Link>
    </footer>
  );
}
