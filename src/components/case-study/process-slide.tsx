"use client";

// The process slide: one tab per step, with its bullets on the left and
// its figure (or problem → fix rows) on the right, and a row of chips
// with everything that shipped under them.

import { useState } from "react";
import Image from "next/image";
import { pick, pickList } from "@/lib/case-study";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import type { AsideBlock, ProcessStep, StepFigure, StepPanel } from "@/lib/data/projects";
import { InlineText } from "@/components/work/rich-text";
import { Enlargeable } from "@/components/work/project-figure";
import { Tabs } from "./tabs";
import s from "./case-study.module.css";

/** The shape of .panel, so a crop can be fitted inside it. */
const PANEL_RATIO = 8 / 5;
const letter = (i: number) => String.fromCharCode(97 + i);

/** One part of an image: the file is scaled and shifted so only `crop` shows. */
function Crop({ panel, alt }: { panel: StepPanel; alt: string }) {
  const [width, height] = panel.size;
  const [x, y, w, h] = panel.crop ?? [0, 0, width, height];
  const fitted = Math.min(1, w / h / PANEL_RATIO);
  return (
    <span className={s.crop} style={{ width: `${fitted * 100}%`, aspectRatio: `${w} / ${h}` }}>
      <Image
        // Keyed so the old image is gone while the next one loads.
        key={panel.src}
        src={panel.src}
        alt={alt}
        width={width}
        height={height}
        sizes={`${Math.round((460 * fitted * width) / w)}px`}
        style={{ width: `${(width / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }}
      />
    </span>
  );
}

function FigureCard({ figures, locale, t }: { figures: StepFigure[]; locale: Locale; t: Dictionary }) {
  const [at, setAt] = useState({ figure: 0, panel: 0 });
  const figure = figures[at.figure];
  const panel = figure.panels[at.panel];
  const label = pick(panel.label, locale);
  const caption = pick(panel.caption ?? figure.caption, locale);

  return (
    <div className={s.figureSide}>
      {figures.length > 1 ? (
        <Tabs
          label={t.work.figureSwitchLabel}
          items={figures.map((f) => pick(f.name, locale))}
          value={at.figure}
          onChange={(i) => setAt({ figure: i, panel: 0 })}
          className={s.options}
          buttonClassName={s.option}
        />
      ) : null}
      <div className={s.figure}>
        <div className={s.figureHead}>
          <span aria-live="polite">
            {figure.panels.length > 1 ? `(${letter(at.panel)}) ` : null}
            {label}
          </span>
          {figure.panels.length > 1 ? (
            <Tabs
              label={t.work.figureSwitchLabel}
              items={figure.panels.map((_, i) => letter(i))}
              value={at.panel}
              onChange={(i) => setAt({ ...at, panel: i })}
              className={s.switch}
            />
          ) : null}
        </div>
        <Enlargeable
          src={panel.src}
          alt={caption || label}
          enlargeLabel={t.work.enlargeLabel}
          closeLabel={t.work.closeLabel}
          className="rounded-[10px]"
          style={{ background: "#fff", borderColor: "transparent" }}
        >
          <span className={s.panel}>
            <Crop panel={panel} alt={caption || label} />
          </span>
        </Enlargeable>
      </div>
      {caption ? <p className={s.caption}>{caption}</p> : null}
    </div>
  );
}

export function FixRows({ items, locale, t }: { items: NonNullable<ProcessStep["fixes"]>; locale: Locale; t: Dictionary }) {
  return (
    <div className={s.fixes}>
      {items.map((x, i) => (
        <div key={i} className={s.fix}>
          <div>
            <div className={s.k}>{t.work.problemLabel}</div>
            <InlineText text={pick(x.problem, locale)} />
          </div>
          <span aria-hidden="true">→</span>
          <div>
            <div className={s.k}>{t.work.fixLabel}</div>
            <InlineText text={pick(x.fix, locale)} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProcessSlide({
  block,
  heading,
  locale,
  t,
}: {
  block: Extract<AsideBlock, { type: "steps" }>;
  heading: React.ReactNode;
  locale: Locale;
  t: Dictionary;
}) {
  const [at, setAt] = useState(0);
  const step = block.items[at];
  const shipped = pickList(block.shipped, locale);

  return (
    <>
      <div className={s.processHead}>
        {heading}
        <Tabs
          label={t.work.stepsLabel}
          items={block.items.map((x) => pick(x.tab, locale))}
          value={at}
          onChange={setAt}
        />
      </div>
      <div className={`${s.two} ${s.process} ${step.figures ? s.withFigure : ""}`}>
        <div>
          <h3>{pick(step.title, locale)}</h3>
          <ul className={s.bullets}>
            {pickList(step.bullets, locale).map((line) => (
              <li key={line}>
                <InlineText text={line} />
              </li>
            ))}
          </ul>
        </div>
        {step.figures ? <FigureCard key={at} figures={step.figures} locale={locale} t={t} /> : null}
        {step.fixes ? <FixRows items={step.fixes} locale={locale} t={t} /> : null}
      </div>
      {shipped.length ? (
        <div className={s.shipped}>
          <span className={s.k}>{t.work.shippedLabel}</span>
          <ol>
            {shipped.map((x, i) => (
              <li key={x}>
                <i>{String(i + 1).padStart(2, "0")}</i>
                <InlineText text={x} />
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </>
  );
}
