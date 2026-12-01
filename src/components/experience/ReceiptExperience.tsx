"use client";

import { useEffect, useRef, useState } from "react";
import { LINKS } from "@/lib/data/links";
import { useLocale } from "@/components/providers/locale-provider";
import { EXPERIENCE, type Role } from "@/data/experience";
import s from "./receipt.module.css";

// "Apr 2024–May 2026" -> "Apr 2024 to May 2026", for the accessible name.
function readableDates(dates: string, locale: "en" | "es") {
  return dates.replace(/\s*–\s*/g, locale === "es" ? " a " : " to ");
}

export function ReceiptExperience() {
  const { locale, t } = useLocale();
  const monthYear = new Date().toLocaleDateString(locale === "es" ? "es-MX" : "en-US", {
    month: "long",
    year: "numeric",
  });
  const [openId, setOpenId] = useState<string | null>(EXPERIENCE[0]?.id ?? null);
  const [printing, setPrinting] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPrinting(true);
      return;
    }

    const el = wrapRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPrinting(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={s.card} ref={wrapRef}>
      <div className={s.printerSlot} aria-hidden="true" />
      <div className={`${s.paper} ${printing ? s.printing : ""}`}>
        <header className={s.paperHeader}>
          <div className={s.brand}>MARCO BOSQUEZ</div>
          <div className={s.tagline}>{t.about.receipt.tagline}</div>
          <div className={s.orderLine}>
            {t.about.receipt.orderPrefix} · {monthYear} · {t.about.receipt.cashier}: pingu
          </div>
        </header>

        <div className={s.divider} aria-hidden="true" />

        <div className={s.colHeader} aria-hidden="true">
          <span>{t.about.receipt.itemCol}</span>
          <span>{t.about.receipt.datesCol}</span>
        </div>

        <div className={s.itemsList}>
          <ul className={s.items}>
            {EXPERIENCE.map((entry) => (
              <ExperienceItem
                key={entry.id}
                entry={entry}
                open={openId === entry.id}
                locale={locale}
                onToggle={() => setOpenId((id) => (id === entry.id ? null : entry.id))}
              />
            ))}
          </ul>
        </div>

        <div className={s.divider} aria-hidden="true" />

        <div className={s.totals}>
          <div className={s.totalRow}>
            <span>{t.about.receipt.workLabel}</span>
            <span className={s.leader} aria-hidden="true" />
            <span>{t.about.receipt.workValue}</span>
          </div>
          <div className={s.totalRow}>
            <span>{t.about.receipt.degreesLabel}</span>
            <span className={s.leader} aria-hidden="true" />
            <span>{t.about.receipt.degreesValue}</span>
          </div>
          <div className={s.totalRow}>
            <span>{t.about.receipt.pubsLabel}</span>
            <span className={s.leader} aria-hidden="true" />
            <span>{t.about.receipt.pubsValue}</span>
          </div>
          <div className={`${s.totalRow} ${s.totalFinal}`}>
            <span>{t.about.receipt.totalLabel}</span>
            <span className={s.leader} aria-hidden="true" />
            <span>{t.about.receipt.totalValue}</span>
          </div>
        </div>

        <div className={s.divider} aria-hidden="true" />

        <a href={LINKS.resume} download className={s.tearOff}>
          {t.about.receipt.tearOff}
        </a>
      </div>
    </div>
  );
}

function ExperienceItem({
  entry,
  open,
  locale,
  onToggle,
}: {
  entry: Role;
  open: boolean;
  locale: "en" | "es";
  onToggle: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);

  function handleClick() {
    onToggle();
    // Opening a row grows the whole receipt now (no inner scroll
    // container to contain it in), which can push the row itself
    // below the fold on the page — ease it back into view.
    requestAnimationFrame(() => {
      btnRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  return (
    <li className={s.item}>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-label={`${entry.role[locale]}, ${entry.org}, ${readableDates(entry.dates, locale)}`}
        onClick={handleClick}
        className={s.itemButton}
      >
        <span className={s.itemLine} aria-hidden="true">
          <span className={s.sign}>{open ? "−" : "+"}</span>
          <span className={s.roleText}>{entry.role[locale]}</span>
          <span className={s.leader} />
          <span className={s.dates}>{entry.dates}</span>
        </span>
        <span className={s.orgLine} aria-hidden="true">
          @ {entry.org}
        </span>
      </button>
      {open ? (
        <ul className={s.notes}>
          {entry.notes[locale].map((note, i) => (
            <li key={i}>- {note}</li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
