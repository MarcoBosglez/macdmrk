"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { useSound } from "@/components/providers/sound-provider";
import { Button, Card } from "@/components/ui";

export function NotFoundContent() {
  const { t } = useLocale();
  const { playClick } = useSound();

  return (
    <div className="animate-fade flex h-full items-center justify-center py-1.5">
      <Card className="flex max-w-[440px] flex-col items-center gap-3 p-8 text-center [backdrop-filter:blur(22px)_saturate(1.3)]">
        <div className="font-mono text-[11px] tracking-[0.16em] uppercase text-accent">
          ~/ cat 404.txt
        </div>
        <div
          className="text-accent"
          style={{ fontSize: "clamp(48px, 12vw, 72px)", fontVariationSettings: "'wght' 800", lineHeight: 1 }}
        >
          {t.notFound.title}
        </div>
        <p className="text-[13px] leading-relaxed text-dim">{t.notFound.description}</p>
        <Button href="/" variant="primary" className="mt-1" onClick={() => playClick("nav")}>
          {t.notFound.cta}
        </Button>
      </Card>
    </div>
  );
}
