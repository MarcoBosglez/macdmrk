"use client";

// This page stays a client component — not a true Server Component —
// because `locale`/`t` come from a client-side React Context
// (LocaleProvider) with no server-readable equivalent (no locale
// cookie/segment), and `playClick` needs the SoundProvider context.
// Every other top-level view in this app (Hero, WorkView, AboutContent,
// ContactView) is "use client" for the same reason.
//
// Layout: hero → band (timeline, team, stack) → question/answer cards →
// one slide per section → next-project card. The pieces live in
// components/case-study, and each one only shows when the project has
// the data for it (see lib/data/projects.ts). The nav (rail/tab/sidebar,
// prev/next, section progress) isn't on this page's own content — it's
// CaseNav, wrapping everything below.

import { useMemo } from "react";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { useSound } from "@/components/providers/sound-provider";
import { BackdropDim } from "@/components/chrome/backdrop-dim";
import { SiteFooter } from "@/components/chrome/site-footer";
import { CaseNav } from "@/components/case-nav/CaseNav";
import caseNavStyles from "@/components/case-nav/case-nav.module.css";
import { Band, Hero, StoryCards } from "@/components/case-study/top";
import { Slides } from "@/components/case-study/slides";
import s from "@/components/case-study/case-study.module.css";
import { pick, resolveSlides } from "@/lib/case-study";
import type { Project } from "@/lib/data/projects";

export function ProjectPage({ project, projects }: { project: Project; projects: Project[] }) {
  const { locale, t } = useLocale();
  const { playClick } = useSound();
  const onNav = () => playClick("nav");

  const index = projects.findIndex((p) => p.slug === project.slug);
  const total = projects.length;
  const prev = projects[(index - 1 + total) % total];
  const next = projects[(index + 1) % total];
  const two = (n: number) => String(n).padStart(2, "0");

  const slides = useMemo(() => resolveSlides(project), [project]);
  const navSections = useMemo(
    () => slides.map((x) => ({ anchor: x.anchor, num: x.num, label: pick(x.kicker, locale) })),
    [slides, locale],
  );

  return (
    <article className="relative flex h-full min-h-0 w-full justify-center overflow-hidden text-ink">
      <BackdropDim />
      <CaseNav project={project} projects={projects} index={index} sections={navSections} locale={locale} t={t} onNav={onNav}>
        <div
          data-project-scroll
          className={`flex h-full min-h-0 w-full flex-col overflow-y-auto ${caseNavStyles.scrollArea}`}
        >
          {/* This is the thing meant to visibly change on every project
              switch — Next.js remounts the whole page on a slug change,
              which replays this fade automatically. The nav around it
              stays static on purpose (see CaseNav/ProjectSidebar's
              `animateIn` — it skips the sidebar's own entrance animation
              on that same remount). */}
          <div className={`animate-fade self-center py-6 ${s.page}`}>
            <div className={s.stack}>
              <Hero project={project} locale={locale} t={t} index={index} onNav={onNav} />
              <Band project={project} locale={locale} t={t} />
              <StoryCards project={project} locale={locale} t={t} />
              <Slides slides={slides} ctx={{ locale, t, members: project.team?.members }} />

              <section aria-label={t.work.nextProjectCta} className={`${s.card} ${s.next}`}>
                <div>
                  <div className={s.k}>
                    {t.work.nextProjectCta} · {two(((index + 1) % total) + 1)}
                  </div>
                  <Link href={`/work/${next.slug}`} onClick={onNav} className={s.nextTitle}>
                    {pick(next.title, locale)} <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className={s.pager}>
                  <Link href={`/work/${prev.slug}`} onClick={onNav}>
                    {t.work.prevProjectLabel}
                  </Link>
                  <span>
                    <b>{two(index + 1)}</b> / {two(total)}
                  </span>
                  <Link href={`/work/${next.slug}`} onClick={onNav}>
                    {t.work.nextProjectLabel}
                  </Link>
                </div>
              </section>

              <SiteFooter />
            </div>
          </div>
        </div>
      </CaseNav>
    </article>
  );
}
