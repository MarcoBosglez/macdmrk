"use client";

// Mixed content: the `blocks` of a section (see ProjectBlock in
// lib/data/projects.ts). Every kind is drawn in `Block`, so adding one
// means adding a case to that type and one here. `arrange` decides which
// blocks sit next to each other.

import { pick, pickList } from "@/lib/case-study";
import type { Copy, CopyList, ProjectBlock } from "@/lib/data/projects";
import { InlineText, RichText } from "@/components/work/rich-text";
import { ProjectDemo } from "@/components/work/project-demo";
import { Note, SlideDeck, SlideFigure, Stats, Terminal, type SlideContext } from "./asides";
import { FixRows } from "./process-slide";
import s from "./case-study.module.css";

/** A block with its figure number, when it's a figure ("02"). */
export type NumberedBlock = { block: ProjectBlock; num: string };

/**
 * One line of a slide:
 *  - split: text on the left, what goes with it on the right
 *  - prose: text (or a note, or a list) on its own
 *  - gallery: two or more images side by side
 *  - full: anything that needs the whole width
 */
export type Row =
  | { kind: "split"; left: NumberedBlock[]; right: NumberedBlock[] }
  | { kind: "prose" | "gallery" | "full"; blocks: NumberedBlock[] };

const BESIDE_TEXT = ["beforeAfter", "bullets", "callout", "code", "figure", "quote"];

export function arrange(blocks: NumberedBlock[]): Row[] {
  const rows: Row[] = [];
  let i = 0;
  const take = (fits: (b: ProjectBlock) => boolean) => {
    const from = i;
    while (i < blocks.length && fits(blocks[i].block)) i++;
    return blocks.slice(from, i);
  };

  while (i < blocks.length) {
    const text = take((b) => b.type === "text");
    const beside = take((b) => BESIDE_TEXT.includes(b.type));
    const images = beside.filter((b) => b.block.type === "figure");

    if (images.length > 1) {
      const rest = beside.filter((b) => b.block.type !== "figure");
      if (text.length && rest.length) rows.push({ kind: "split", left: text, right: rest });
      else if (text.length || rest.length) rows.push({ kind: "prose", blocks: [...text, ...rest] });
      rows.push({ kind: "gallery", blocks: images });
    } else if (text.length && beside.length) {
      rows.push({ kind: "split", left: text, right: beside });
    } else if (text.length || beside.length) {
      rows.push({ kind: "prose", blocks: [...text, ...beside] });
    } else {
      rows.push({ kind: "full", blocks: [blocks[i++]] });
    }
  }
  return rows;
}

const isList = (c: Copy | CopyList): c is CopyList => Array.isArray(c.en);

function Block({ block, num, ctx }: NumberedBlock & { ctx: SlideContext }) {
  const { locale, t } = ctx;
  const title = "title" in block && block.title ? pick(block.title, locale) : "";
  const label = title ? <div className={s.k}>{title}</div> : null;

  switch (block.type) {
    case "text":
      return <RichText className={s.body} text={pick(block.text, locale)} />;

    case "bullets":
      return (
        <div>
          {label}
          <ul className={s.bullets} data-mark={block.style ?? "check"}>
            {pickList(block.items, locale).map((line) => (
              <li key={line}>
                <InlineText text={line} />
              </li>
            ))}
          </ul>
        </div>
      );

    case "steps":
      return (
        <div>
          {label}
          <ol className={s.steps}>
            {pickList(block.items, locale).map((line, i) => (
              <li key={line}>
                <i>{String(i + 1).padStart(2, "0")}</i>
                <InlineText text={line} />
              </li>
            ))}
          </ol>
        </div>
      );

    case "timeline":
      return (
        <div>
          {label}
          <ol className={s.dates}>
            {block.items.map((x) => (
              <li key={x.when}>
                <b>{x.when}</b>
                <RichText text={pick(x.text, locale)} />
              </li>
            ))}
          </ol>
        </div>
      );

    case "beforeAfter": {
      const { goal } = block;
      const goals = !goal ? [] : isList(goal) ? pickList(goal, locale) : [pick(goal, locale)];
      const before = pick(block.before, locale);
      if (!before && !goals.length) return null;
      return (
        <Terminal
          before={before}
          beforeLabel={block.beforeLabel ? pick(block.beforeLabel, locale) : t.work.beforeLabel}
          goals={goals}
          goalLabel={
            block.goalLabel ? pick(block.goalLabel, locale) : goals.length > 1 ? t.work.goalsLabel : t.work.goalLabel
          }
        />
      );
    }

    case "challenges":
      return <FixRows items={block.items} locale={locale} t={t} />;

    case "stats":
      return <Stats items={block.items} locale={locale} />;

    case "figure":
      return (
        <div className={block.size === "small" ? "w-full max-w-sm" : undefined}>
          <SlideFigure figure={block} num={num} sizes="(max-width: 900px) 100vw, 620px" ctx={ctx} />
        </div>
      );

    case "slides":
      return <SlideDeck deck={block} ctx={ctx} />;

    case "callout":
      return <Note title={title} text={pick(block.text, locale)} tone={block.tone} />;

    case "code":
      return (
        <figure className={s.column}>
          <div className={s.code}>
            {block.file ? <div>{block.file}</div> : null}
            <pre>
              <code>{block.code}</code>
            </pre>
          </div>
          {block.caption ? <figcaption className={s.caption}>{pick(block.caption, locale)}</figcaption> : null}
        </figure>
      );

    case "demo":
      return (
        <ProjectDemo
          src={block.src}
          title={title}
          channel={block.channel}
          aspect={block.aspect}
          allow={block.allow}
          height={block.height}
          caption={pick(block.caption, locale) || undefined}
        />
      );

    case "quote":
      return (
        <figure className={s.body}>
          <blockquote>
            <InlineText text={pick(block.text, locale)} />
          </blockquote>
          {block.by ? <figcaption className={s.caption}>— {block.by}</figcaption> : null}
        </figure>
      );
  }
}

export function Blocks({ blocks, ctx }: { blocks: NumberedBlock[]; ctx: SlideContext }) {
  return blocks.map((b, i) => <Block key={i} {...b} ctx={ctx} />);
}

const ROW_CLASS = { gallery: s.gallery, prose: `${s.column} ${s.measure}`, full: undefined };

export function Rows({ rows, ctx }: { rows: Row[]; ctx: SlideContext }) {
  return (
    <div className={s.rows}>
      {rows.map((row, i) =>
        row.kind === "split" ? (
          <div key={i} className={s.two}>
            <div className={s.column}>
              <Blocks blocks={row.left} ctx={ctx} />
            </div>
            <div className={s.column}>
              <Blocks blocks={row.right} ctx={ctx} />
            </div>
          </div>
        ) : (
          <div key={i} className={ROW_CLASS[row.kind]}>
            <Blocks blocks={row.blocks} ctx={ctx} />
          </div>
        ),
      )}
    </div>
  );
}
