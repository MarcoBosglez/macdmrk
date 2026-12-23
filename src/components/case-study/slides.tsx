"use client";

// The body of a case study: one slide per section, then the outcome. A
// slide is a card with its progress on the top edge, a "02 · IDEA" tag
// and its content in two columns. The nav scrolls to these and tracks
// them by id.

import { pick, type Slide } from "@/lib/case-study";
import { RichText } from "@/components/work/rich-text";
import type { AsideBlock } from "@/lib/data/projects";
import { Aside, Stats, type SlideContext } from "./asides";
import { arrange, Blocks, Rows, type NumberedBlock } from "./blocks";
import { DemoSlide } from "./demo-slide";
import { ProcessSlide } from "./process-slide";
import { cardClass } from "@/components/ui";
import s from "./case-study.module.css";

/** A title longer than this is a sentence, and gets a smaller size. */
const LONG_TITLE = 60;

type Numbered = { slide: Slide; asideNums: string[]; blocks: NumberedBlock[] };

/** Figures are numbered in reading order across the whole page. */
function numberFigures(slides: Slide[]): Numbered[] {
  let count = 0;
  const num = (type: string) => (type === "figure" ? String(++count).padStart(2, "0") : "");
  return slides.map((slide) => ({
    slide,
    blocks: (slide.blocks ?? []).filter((b) => !b.hidden).map((block) => ({ block, num: num(block.type) })),
    asideNums: slide.asides.map((a) => num(a.type)),
  }));
}

function SlideContent({ slide, asideNums, blocks, ctx }: Numbered & { ctx: SlideContext }) {
  const { locale, t } = ctx;
  const { asides } = slide;
  const body = pick(slide.body, locale);
  const title = pick(slide.title, locale);
  const heading = title ? (
    <h2 id={`${slide.anchor}-heading`} className={s.title} data-long={title.length > LONG_TITLE || undefined}>
      {title}
    </h2>
  ) : null;
  const text = body ? <RichText className={s.body} text={body} /> : null;

  const find = <T extends AsideBlock["type"]>(type: T) =>
    asides.find((a): a is Extract<AsideBlock, { type: T }> => a.type === type);

  const demo = find("demo");
  if (demo) {
    return (
      <DemoSlide src={demo.src} frameTitle={pick(demo.title, locale)} heading={heading} body={body} locale={locale} />
    );
  }
  const steps = find("steps");
  if (steps) return <ProcessSlide block={steps} heading={heading} locale={locale} t={t} />;

  // Big numbers go under the text, across the whole slide.
  if (asides.length === 1 && asides[0].type === "stats") {
    return (
      <div className={s.rows}>
        <div className={`${s.two} ${s.top}`}>
          {heading}
          {text}
        </div>
        <Stats items={asides[0].items} locale={locale} />
      </div>
    );
  }

  if (asides.length) {
    const left = asides[0].type === "figure" && asides[0].side === "left";
    const wide = asides.some((a) => a.type === "slides");
    return (
      <div className={`${s.two} ${left ? s.asideLeft : ""} ${wide ? s.wideRight : ""}`}>
        <div className={s.column}>
          {heading}
          {text}
          <Blocks blocks={blocks} ctx={ctx} />
        </div>
        <div className={s.column}>
          {asides.map((a, i) => (
            <Aside key={i} block={a} num={asideNums[i]} ctx={ctx} />
          ))}
        </div>
      </div>
    );
  }

  // Only blocks: the first row sits next to the title, the rest under it.
  const [first, ...rest] = arrange(blocks);
  if (first?.kind === "split" || first?.kind === "prose") {
    const split = first.kind === "split";
    return (
      <>
        <div className={split ? s.two : `${s.two} ${s.top}`}>
          <div className={s.column}>
            {heading}
            {text}
            {split ? <Blocks blocks={first.left} ctx={ctx} /> : null}
          </div>
          <div className={s.column}>
            <Blocks blocks={split ? first.right : first.blocks} ctx={ctx} />
          </div>
        </div>
        {rest.length ? <Rows rows={rest} ctx={ctx} /> : null}
      </>
    );
  }
  return (
    <>
      {heading}
      {text}
      {first ? <Rows rows={[first, ...rest]} ctx={ctx} /> : null}
    </>
  );
}

export function Slides({ slides, ctx }: { slides: Slide[]; ctx: SlideContext }) {
  const total = String(slides.length).padStart(2, "0");
  return numberFigures(slides).map((x, i) => {
    const { slide } = x;
    return (
      <section
        key={slide.anchor}
        id={slide.anchor}
        aria-labelledby={slide.title ? `${slide.anchor}-heading` : `${slide.anchor}-tag`}
        className={cardClass({ tone: "deep" }, `${s.slide} reveal`)}
      >
        <span className={s.bar} style={{ width: `${((i + 1) / slides.length) * 100}%` }} aria-hidden="true" />
        <div className={s.slideTop}>
          <span id={`${slide.anchor}-tag`} className={s.k}>
            {slide.num} · {pick(slide.kicker, ctx.locale)}
          </span>
          <span className={s.count}>
            <b>{slide.num}</b> / {total}
          </span>
        </div>
        <SlideContent {...x} ctx={ctx} />
      </section>
    );
  });
}
