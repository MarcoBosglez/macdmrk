"use client";

// The top of a case study: the hero, the band with the facts (timeline,
// status, team, stack) and the question → answer cards.

import { ExternalLink } from "lucide-react";
import { pick } from "@/lib/case-study";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import type { Copy, Milestone, Project, StackItem } from "@/lib/data/projects";
import { isGithubUrl } from "@/components/work/project-card";
import { GhIcon } from "@/components/chrome/link-icons";
import { Enlargeable } from "@/components/work/project-figure";
import { ThemeCoverImage } from "@/components/work/theme-cover-image";
import { Button, cardClass, chipClass } from "@/components/ui";
import { Avatar } from "./asides";
import s from "./case-study.module.css";

type Props = { project: Project; locale: Locale; t: Dictionary };

/** A name longer than this takes a smaller size so it stays on two or three lines. */
const LONG_NAME = 28;

export function Hero({ project, locale, t, index, onNav }: Props & { index: number; onNav: () => void }) {
  const title = pick(project.title, locale);
  const github = project.url ? isGithubUrl(project.url) : false;
  return (
    <section aria-label={title} className={s.hero}>
      <div>
        <div className={`${s.k} ${s.heroKicker}`}>
          {String(index + 1).padStart(2, "0")} · {project.slug} · {project.years}
        </div>
        <h1 className={title.length > LONG_NAME ? `${s.heroTitle} ${s.heroTitleLong}` : s.heroTitle}>{title}</h1>
        {project.pitch ? <p className={s.heroText}>{pick(project.pitch, locale)}</p> : null}
        {project.demoUrl || project.url ? (
          <div className={s.heroLinks}>
            {project.demoUrl ? (
              <Button href={project.demoUrl} external variant="primary" onClick={onNav}>
                {t.work.heroLiveLabel} ↗
              </Button>
            ) : null}
            {project.url ? (
              <Button href={project.url} external onClick={onNav}>
                {github ? <GhIcon className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" aria-hidden="true" />}
                {github ? t.work.viewCode : t.work.viewProject} ↗
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      {project.heroImage ? (
        // The box has the cover art's own 2080×1280 shape, so nothing is
        // cropped. The art already has its window dots drawn in.
        <Enlargeable
          src={project.heroImage}
          alt={title}
          enlargeLabel={t.work.enlargeLabel}
          closeLabel={t.work.closeLabel}
          className={s.heroShot}
        >
          <ThemeCoverImage
            srcDark={project.heroImage}
            srcLight={project.heroImageLight}
            alt={title}
            sizes="(max-width: 900px) 100vw, 680px"
            className="object-cover"
            priority
          />
        </Enlargeable>
      ) : null}
    </section>
  );
}

const STATE_LABEL = { done: "milestoneDone", now: "milestoneNow", todo: "milestoneTodo" } as const;

/** The milestones on a line, filled up to the latest one reached. */
function Rail({ milestones, locale, t }: { milestones: Milestone[]; locale: Locale; t: Dictionary }) {
  const at = (i: number) => `${(i / Math.max(1, milestones.length - 1)) * 100}%`;
  const reached = milestones.reduce((last, m, i) => (m.state === "todo" ? last : i), 0);
  return (
    <div className={s.railScroll}>
      <div className={s.rail}>
        <span className={s.railFill} style={{ width: at(reached) }} aria-hidden="true" />
        <ol>
          {milestones.map((m, i) => (
            <li
              key={m.label.en}
              className={s.milestone}
              data-state={m.state}
              style={{ left: at(i) }}
              aria-current={m.state === "now" ? "step" : undefined}
            >
              <i aria-hidden="true" />
              <span>
                <b>{pick(m.label, locale)}</b>
                {m.date ? <span>{pick(m.date, locale)}</span> : null}
                <span className="sr-only"> ({t.work[STATE_LABEL[m.state]]})</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const KIND_COLOR: Record<StackItem["kind"], string> = {
  field: "var(--ai-mint)",
  algorithm: "var(--cs-blue)",
  technique: "var(--cs-coral)",
  language: "var(--cs-amber)",
};

export function Band({ project, locale, t }: Props) {
  const { timeline, status, team, stack, role, tags } = project;
  const L = (c: Copy | undefined) => pick(c, locale);
  const part = L(team?.myPart ?? role);
  const me = team?.members?.find((m) => m.isMe);
  const length = L(timeline?.length ?? timeline?.label);
  const chips: { name: string; kind?: StackItem["kind"] }[] = stack ?? tags.map((name) => ({ name }));
  if (!timeline && !status && !team && !part && !chips.length) return null;

  const statusPill = status ? (
    <span className={chipClass({ size: "sm", accent: true }, s.status)}>
      {status.live ? <i aria-hidden="true" /> : null}
      {L(status.text)}
    </span>
  ) : null;

  return (
    <section aria-label={t.work.timelineLabel} className={cardClass({ tone: "deep" }, s.band)}>
      {timeline?.milestones?.length ? (
        <div className={s.bandTop}>
          <div className="min-w-0">
            <div className={s.bandHead}>
              <span className={s.k}>
                {t.work.timelineLabel} · {length}
              </span>
              {statusPill}
            </div>
            <Rail milestones={timeline.milestones} locale={locale} t={t} />
          </div>
          {team ? (
            <div className={s.team}>
              <div>
                <div className={s.k}>
                  {team.size
                    ? t.work.teamOfLabel.replace("{n}", String(team.size))
                    : `${t.work.teamLabel} · ${L(team.label)}`}
                </div>
                {team.members ? (
                  <div className={s.avatars}>
                    <span>
                      {team.members.map((m, i) => (
                        <Avatar key={m.name} member={m} index={i} />
                      ))}
                    </span>
                    {me ? <span>{t.work.meHint.replace("{initial}", me.initial)}</span> : null}
                  </div>
                ) : null}
              </div>
              {part ? (
                <div>
                  <div className={s.k}>{t.work.myPartLabel}</div>
                  <div className={s.part}>{part}</div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <dl className={s.facts}>
          {timeline ? (
            <div>
              <dt className={s.k}>{t.work.timelineLabel}</dt>
              <dd className={s.part}>{length}</dd>
            </div>
          ) : null}
          {team ? (
            <div>
              <dt className={s.k}>{t.work.teamLabel}</dt>
              <dd className={s.part}>{L(team.label)}</dd>
            </div>
          ) : null}
          {part ? (
            <div>
              <dt className={s.k}>{t.work.myPartLabel}</dt>
              <dd className={s.part}>{part}</dd>
            </div>
          ) : null}
          {statusPill ? (
            <div>
              <dt className={s.k}>{t.work.statusLabel}</dt>
              <dd>{statusPill}</dd>
            </div>
          ) : null}
        </dl>
      )}
      {chips.length ? (
        <div className={s.stackRow}>
          <span className={s.k}>{t.work.stackLabel}</span>
          {chips.map((x) => (
            <span key={x.name} className={chipClass()}>
              {x.kind ? <i style={{ color: KIND_COLOR[x.kind] }} aria-hidden="true" /> : null}
              {x.name}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** Question → what I built → answer. Older projects fill it from `tldr`. */
export function StoryCards({ project, locale, t }: Props) {
  const { story, tldr } = project;
  const L = (c: Copy | undefined) => pick(c, locale);
  const cards = story
    ? {
        label: t.work.questionLabel,
        question: L(story.question),
        context: L(story.context),
        built: L(story.built),
        answerLabel: L(story.answerLabel) || t.work.answerLabel,
        answer: L(story.answer),
      }
    : tldr
      ? {
          label: t.work.tldrProblemLabel,
          question: L(tldr.problem),
          context: "",
          built: L(tldr.built),
          answerLabel: t.work.tldrResultLabel,
          answer: L(tldr.result),
        }
      : null;
  if (!cards) return null;

  return (
    <section aria-label={t.work.tldrSectionLabel} className={s.qa}>
      <div className={cardClass({ tone: "deep" }, s.question)}>
        <div>
          <div className={s.k}>{cards.label}</div>
          <h2 data-long={story ? undefined : true}>{cards.question}</h2>
        </div>
        {cards.context ? <p>{cards.context}</p> : null}
      </div>
      <div className={cardClass({ tone: "deep" })}>
        <div className={s.k}>{t.work.tldrBuiltLabel}</div>
        <p>{cards.built}</p>
      </div>
      <div className={cardClass({ tone: "deep" }, s.answer)}>
        <div className={s.k}>{cards.answerLabel}</div>
        <p>{cards.answer}</p>
      </div>
    </section>
  );
}
