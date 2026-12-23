"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useSound } from "@/components/providers/sound-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { NAV_ITEMS, isMinimalChromePage } from "@/lib/data/nav";
import { Button } from "@/components/ui";

// The mobile nav: a single round button fixed at the bottom-left that
// pops open a stack of "bubble" links above it. Hidden at md and up,
// where the ChromeBar pill nav takes over.
export function MobileNavBubbles() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { playClick } = useSound();
  const { t } = useLocale();

  // Same reduction as ChromeBar: a project's own page carries its own
  // back link + switcher, and /lift, /meal aren't part of the
  // section flow at all.
  if (isMinimalChromePage(pathname)) return null;

  function closeAfterNavigating() {
    playClick("nav");
    setOpen(false);
  }

  // Reversed so the first nav item sits nearest the button.
  const itemsNearestFirst = [...NAV_ITEMS].reverse();

  return (
    // Wrapper stays button-sized (the popup list is absolute) so the
    // button doesn't shift as the list opens/closes.
    <div className="fixed bottom-6 left-6 z-30 [--btn-bg:var(--bg)] md:hidden" style={{ viewTransitionName: "mobile-nav" }}>
      <div className="pointer-events-none absolute bottom-full left-0 mb-2.5 flex flex-col items-start gap-2.5">
        <AnimatePresence>
          {open &&
            itemsNearestFirst.map((item, index) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, scale: 0.6, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.6, y: 16 }}
                  transition={{ duration: 0.15, delay: index * 0.03 }}
                  className="pointer-events-auto"
                >
                  <Button
                    href={item.href}
                    size="sm"
                    variant={active ? "primary" : "secondary"}
                    aria-current={active ? "page" : undefined}
                    onClick={closeAfterNavigating}
                    className="shadow-lg"
                  >
                    {t.nav[item.key]}
                  </Button>
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>

      <Button
        icon
        onClick={() => {
          playClick("toggle");
          setOpen((wasOpen) => !wasOpen);
        }}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="shadow-lg"
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
      </Button>
    </div>
  );
}
