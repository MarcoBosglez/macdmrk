"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { useSound } from "@/components/providers/sound-provider";
import { ProjectCard } from "@/components/work/project-card";
import { Button } from "@/components/ui";
import type { Project } from "@/lib/data/projects";
import { featuredProjects } from "./featured-projects";
import s from "./featured-work.module.css";

export default function FeaturedWork({
  projects = featuredProjects,
  allWorkHref = "/work",
  className,
}: {
  projects?: Project[];
  allWorkHref?: string;
  className?: string;
}) {
  const { t } = useLocale();
  const { playClick } = useSound();

  if (projects.length === 0) return null;

  return (
    <div className={[s.section, className].filter(Boolean).join(" ")}>
      <div className={s.header}>
        <span className={s.label}>★ {t.work.kindFeatured}</span>
        <span className={s.rule} aria-hidden="true" />
        <Button href={allWorkHref} className={s.allWork} onClick={() => playClick("nav")}>
          <span>{t.work.allWorkLabel}</span>
          <span className={s.count}>[{projects.length}]</span>
          <span className={s.arrow} aria-hidden="true">
            <span className={s.arrowLine} />
            <span>&gt;</span>
          </span>
        </Button>
      </div>

      <div className={s.grid}>
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} layout="hub" morph float={i} onNav={() => playClick("nav")} />
        ))}
      </div>
    </div>
  );
}
