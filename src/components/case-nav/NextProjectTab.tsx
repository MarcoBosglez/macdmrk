"use client";

// Open-mode right-edge tab: a peek at the next project. Clicking it
// opens sidebar mode (doesn't navigate) — the sidebar is where you
// actually jump to that project.

import type { Project } from "@/lib/data/projects";
import { ThemeCoverImage } from "@/components/work/theme-cover-image";
import s from "./case-nav.module.css";

export function NextProjectTab({
  project,
  index,
  total,
  title,
  nextLabel,
  allProjectsLabel,
  onOpenSidebar,
}: {
  project: Project;
  index: number;
  total: number;
  title: string;
  nextLabel: string;
  allProjectsLabel: string;
  onOpenSidebar: () => void;
}) {
  return (
    <button
      type="button"
      className={s.tab}
      onClick={onOpenSidebar}
      aria-label={`${allProjectsLabel}, ${nextLabel}: ${title}`}
    >
      <span className={s.tabNext}>{nextLabel} →</span>
      <span className={s.tabBody}>
        <span className={s.tabThumb} aria-hidden="true">
          {project.heroImage ? (
            <ThemeCoverImage
              srcDark={project.heroImage}
              srcLight={project.heroImageLight}
              alt=""
              sizes="150px"
              className="object-cover"
            />
          ) : null}
        </span>
        <span className={s.k}>
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <span className={s.tabTitle}>{title}</span>
        <span className={s.k}>{allProjectsLabel} ▸</span>
      </span>
    </button>
  );
}
