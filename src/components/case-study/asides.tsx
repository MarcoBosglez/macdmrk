"use client";

// The small blocks that sit on the right of a slide (see AsideBlock in
// lib/data/projects.ts). The demo and the process steps are whole slides
// of their own: demo-slide.tsx and process-slide.tsx.

import { pick, pickList } from "@/lib/case-study";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import type { AsideBlock, Copy, ProjectFigure as Figure, TeamMember } from "@/lib/data/projects";
import { InlineText, RichText } from "@/components/work/rich-text";
import { ProjectFigure } from "@/components/work/project-figure";
import { ProjectSlides } from "@/components/work/project-slides";
import { DIAGRAMS } from "./diagrams";
import s from "./case-study.module.css";

/** What an aside still needs to know besides its own data. */
export type SlideContext = { locale: Locale; t: Dictionary; members?: TeamMember[] };

/** The terminal box: an optional "− before: …" line, then "+ goals:". */
export function Terminal({
  before,
  beforeLabel,
  goals,
  goalLabel,
}: {
  before?: string;
  beforeLabel?: string;
  goals: string[];
  goalLabel: string;
}) {
  return (
    <div className={s.term}>
      {before ? (
        <div className={s.termBefore}>
          − {beforeLabel}: <InlineText text={before} />
        </div>
      ) : null}
      {goals.length === 1 ? (
        <div>
          + {goalLabel}: <InlineText text={goals[0]} />
        </div>
      ) : goals.length ? (
        <>
          <div>+ {goalLabel}:</div>
          <ul>
            {goals.map((line) => (
              <li key={line}>
                <InlineText text={line} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

export function Note({ title, text, tone }: { title?: string; text: string; tone?: "note" | "win" | "warn" }) {
  return (
    <div className={s.note} data-tone={tone}>
      {title ? <div className={s.k}>{title}</div> : null}
      <RichText text={text} />
    </div>
  );
}

export function Stats({ items, locale }: { items: { value: string; label: Copy }[]; locale: Locale }) {
  return (
    <ul className={s.stats}>
      {items.map((x) => (
        <li key={x.label.en}>
          <b>{x.value}</b>
          {pick(x.label, locale)}
        </li>
      ))}
    </ul>
  );
}

export function SlideFigure({
  figure,
  num,
  sizes,
  ctx,
}: {
  figure: Figure;
  num: string;
  sizes: string;
  ctx: SlideContext;
}) {
  const caption = pick(figure.caption, ctx.locale) || undefined;
  return (
    <ProjectFigure
      src={figure.src}
      alt={pick(figure.alt, ctx.locale) || caption || ""}
      num={num}
      caption={caption}
      sizes={sizes}
      enlargeLabel={ctx.t.work.enlargeLabel}
      closeLabel={ctx.t.work.closeLabel}
    />
  );
}

export function SlideDeck({ deck, ctx }: { deck: Extract<AsideBlock, { type: "slides" }>; ctx: SlideContext }) {
  const { locale, t } = ctx;
  return (
    <ProjectSlides
      items={deck.items.map((x) => ({ src: x.src, caption: pick(x.caption, locale) }))}
      title={pick(deck.title, locale)}
      aspect={deck.aspect}
      prevLabel={t.work.prevSlideLabel}
      nextLabel={t.work.nextSlideLabel}
      enlargeLabel={t.work.enlargeLabel}
      closeLabel={t.work.closeLabel}
    />
  );
}

const OTHERS = ["var(--cs-blue)", "var(--cs-coral)", "var(--cs-amber)"];

/** A person's initial in a circle: mine in the accent colour, the rest in turn. */
export function Avatar({ member, index }: { member: TeamMember; index: number }) {
  const color = { "--av": OTHERS[index % OTHERS.length], "--av-ink": "var(--cs-on)" } as React.CSSProperties;
  return (
    <span className={s.avatar} style={member.isMe ? undefined : color} aria-hidden="true">
      {member.initial}
    </span>
  );
}

function People({ members, ctx }: { members: TeamMember[]; ctx: SlideContext }) {
  return (
    <ul className={s.column}>
      {members.map((m, i) => (
        <li key={m.name} className={m.isMe ? `${s.person} ${s.me}` : s.person}>
          <Avatar member={m} index={i} />
          <div>
            <div className={s.personName}>
              {m.url ? (
                <a href={m.url} target="_blank" rel="noopener noreferrer">
                  {m.name}
                </a>
              ) : (
                m.name
              )}
              {m.isMe ? <span className={s.k}>{ctx.t.work.myRoleLabel}</span> : null}
            </div>
            <div className={s.personRole}>
              <InlineText text={pick(m.role, ctx.locale)} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Aside({ block, num, ctx }: { block: AsideBlock; num: string; ctx: SlideContext }) {
  const { locale, t } = ctx;
  switch (block.type) {
    case "goals":
      return (
        <Terminal
          goals={pickList(block.items, locale)}
          goalLabel={block.title ? pick(block.title, locale) : t.work.goalsLabel}
        />
      );
    case "compare":
      return (
        <div>
          {block.title ? <div className={s.k}>{pick(block.title, locale)}</div> : null}
          <ul className={s.tiles}>
            {block.items.map((x) => (
              <li key={x.name.en}>
                <b>{pick(x.name, locale)}</b>
                {pick(x.text, locale)}
              </li>
            ))}
          </ul>
        </div>
      );
    case "diagram": {
      const Diagram = DIAGRAMS[block.name];
      return <Diagram locale={locale} />;
    }
    case "note":
      return <Note title={pick(block.title, locale)} text={pick(block.text, locale)} />;
    case "people":
      return ctx.members ? <People members={ctx.members} ctx={ctx} /> : null;
    case "stats":
      return <Stats items={block.items} locale={locale} />;
    case "figure":
      return <SlideFigure figure={block} num={num} sizes="(max-width: 900px) 100vw, 620px" ctx={ctx} />;
    case "slides":
      return <SlideDeck deck={block} ctx={ctx} />;
    case "demo":
    case "steps":
      return null;
  }
}
