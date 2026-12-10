"use client";

import Link from "next/link";
import { localize } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/components/providers/locale-provider";
import { ThemeCoverImage } from "@/components/work/theme-cover-image";
import { featuredProjects, type FeaturedProject } from "./featured-projects";
import s from "./featured-work.module.css";

export default function FeaturedWork({
  projects = featuredProjects,
  allWorkHref = "/work",
  className,
}: {
  projects?: FeaturedProject[];
  allWorkHref?: string;
  className?: string;
}) {
  const { t } = useLocale();

  if (projects.length === 0) return null;

  return (
    <div className={[s.section, className].filter(Boolean).join(" ")}>
      <div className={s.header}>
        <span className={s.label}>★ {t.work.kindFeatured}</span>
        <span className={s.rule} aria-hidden="true" />
        <Link href={allWorkHref} className={s.allWork}>
          <span>{t.work.allWorkLabel}</span>
          <span className={s.count}>[{projects.length}]</span>
          <span className={s.arrow} aria-hidden="true">
            <span className={s.arrowLine} />
            <span>&gt;</span>
          </span>
        </Link>
      </div>

      <div className={s.grid}>
        {projects.map((p, i) => (
          <FeaturedCard key={p.slug} project={p} index={i} />
        ))}
      </div>
    </div>
  );
}

const CATEGORY_LABEL_KEY = {
  personal: "kindPersonal",
  academic: "kindAcademic",
  professional: "kindProfessional",
} as const;

function FeaturedCard({ project: p, index }: { project: FeaturedProject; index: number }) {
  const { locale, t } = useLocale();

  return (
    <Link href={p.href} className={s.card}>
      {p.image ? (
        <span className={s.thumb}>
          <ThemeCoverImage
            srcDark={p.image.src}
            srcLight={p.image.srcLight}
            alt={p.image.alt}
            sizes="(max-width: 640px) 100vw, 340px"
            className={s.thumbImg}
          />
        </span>
      ) : null}
      <div className={s.body}>
        <div className={s.meta}>
          <span className={s.num}>
            <span className={s.star} aria-hidden="true">★</span>
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className={`chip ${s[`cat_${p.category}`]}`}>
            <span className={s.dot} aria-hidden="true" />
            {t.work[CATEGORY_LABEL_KEY[p.category]]}
          </span>
          <span className={s.year}>{p.year}</span>
        </div>
        <div className={s.name}>{localize(p.name, locale)}</div>
        <p className={s.desc}>{localize(p.description, locale)}</p>
      </div>
    </Link>
  );
}
