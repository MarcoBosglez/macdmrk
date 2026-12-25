"use client";

import { useEffect, useState } from "react";
import { Coffee } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { useSound } from "@/components/providers/sound-provider";
import { ViewPane } from "@/components/chrome/view-pane";
import { IgIcon, InIcon, DocIcon, MailIcon, GhIcon } from "@/components/chrome/link-icons";
import { LINKS } from "@/lib/data/links";
import { Button, Card } from "@/components/ui";

function useClock() {
  const [clock, setClock] = useState("--:--");
  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return clock;
}

function Meta({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-muted">{label}</span>
      <span className={`font-mono text-[12px] ${accent ? "text-accent" : "text-ink"}`}>{value}</span>
      {sub ? <span className="font-mono text-[10px] text-muted">{sub}</span> : null}
    </div>
  );
}

// One shared hover for every "elsewhere" row — lift + border-hot + wash.
function ElsewhereRow({
  href,
  Icon,
  name,
  descriptor,
}: {
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
  name: string;
  descriptor: string;
}) {
  const { playClick } = useSound();
  const external = href.startsWith("http");
  return (
    <Card
      as="a"
      tone="deep"
      inner
      interactive
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={() => playClick("nav")}
      className="flex items-center gap-3 px-3.5 py-3"
    >
      <Icon className="h-5 w-5 shrink-0 text-accent" />
      <span className="flex flex-col gap-0.5">
        <span className="text-[14px] text-ink" style={{ fontVariationSettings: "'wght' 700" }}>
          {name}
        </span>
        <span className="font-mono text-[11px] text-muted">{descriptor}</span>
      </span>
    </Card>
  );
}

export function ContactView() {
  const { t } = useLocale();
  const { playClick } = useSound();
  const clock = useClock();

  return (
    <ViewPane>
      <div className="grid w-full max-w-[1000px] items-stretch gap-3.5 md:grid-cols-2">
        {/* Left — intro + mailto button + meta row */}
        <Card tone="deep" className="flex flex-col gap-4 p-6">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-accent">
            {t.contact.eyebrow}
          </span>
          <p
            className="text-ink"
            style={{
              fontSize: "clamp(20px, 2.6vw, 32px)",
              fontVariationSettings: "'wght' 600",
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            {t.contact.lead}
          </p>
          <p className="text-[13px] leading-relaxed text-dim">{t.contact.blurb}</p>

          <Button href={`mailto:${LINKS.email}`} variant="primary" className="self-start" onClick={() => playClick("open")}>
            <MailIcon className="h-4 w-4 shrink-0" />
            {LINKS.email}
          </Button>

          <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3 border-t border-line-soft pt-4">
            <Meta label={t.contact.statusLabel} value={t.contact.statusValue} accent />
            <Meta label={t.contact.localTimeLabel} value={clock} />
            <Meta label={t.contact.replyTimeLabel} value={t.contact.replyTimeValue} />
            <Meta
              label={t.contact.basedInLabel}
              value={t.contact.basedInValue}
              sub={t.contact.basedInSub}
            />
          </div>
        </Card>

        {/* Right — elsewhere: every other way to reach him */}
        <Card tone="deep" className="flex flex-col gap-2 p-4">
          <span className="px-0.5 font-mono text-[10px] tracking-[0.14em] uppercase text-muted">
            {t.contact.elsewhereLabel}
          </span>
          <ElsewhereRow
            href={LINKS.linkedin}
            Icon={InIcon}
            name="LinkedIn"
            descriptor={t.contact.elsewhere.linkedin}
          />
          <ElsewhereRow
            href={LINKS.github}
            Icon={GhIcon}
            name="GitHub"
            descriptor={t.contact.elsewhere.github}
          />
          <ElsewhereRow
            href={LINKS.instagram}
            Icon={IgIcon}
            name="Instagram"
            descriptor={t.contact.elsewhere.instagram}
          />
          <ElsewhereRow
            href={LINKS.resume}
            Icon={DocIcon}
            name="Résumé"
            descriptor={t.contact.elsewhere.resume}
          />
          {LINKS.coffee ? (
            <ElsewhereRow
              href={LINKS.coffee}
              Icon={Coffee}
              name="Buy Me a Coffee"
              descriptor={t.contact.elsewhere.coffee}
            />
          ) : null}
        </Card>
      </div>
    </ViewPane>
  );
}
