"use client";

// The one project card used everywhere: the regular grid and the ★
// Featured row on /work, and Featured on the hub. The content is always
// the same; `layout` only changes how it's arranged.
//
// Every cover is a 2080×1280 illustration, so every layout gives the
// image box exactly that shape (aspect-[2080/1280]) and nothing is ever
// cropped. When a card has to be shorter, the whole box gets smaller
// instead of trimming the art.

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { GhIcon } from "@/components/chrome/link-icons";
import { useLocale } from "@/components/providers/locale-provider";
import { ThemeCoverImage } from "@/components/work/theme-cover-image";
import { localize, type Dictionary } from "@/lib/i18n/dictionaries";
import type { Project, ProjectCategory } from "@/lib/data/projects";

export function isGithubUrl(url: string) {
  try {
    return new URL(url).hostname === "github.com";
  } catch {
    return false;
  }
}

// Same small candy-colour accents used on the project's own page, kept
// consistent across both — personal/professional ride the theme's own
// accent tokens, academic stays a fixed blue (no theme token for it).
const AMBER = "var(--amber)";
const CATEGORY_COLOR: Record<ProjectCategory, string> = {
  personal: "var(--accent)",
  academic: "#7fb2ff",
  professional: AMBER,
};
export const CATEGORY_LABEL_KEY: Record<ProjectCategory, keyof Dictionary["work"]> = {
  personal: "kindPersonal",
  academic: "kindAcademic",
  professional: "kindProfessional",
};

// grid  image on top, text below.
// hub   the same, until the window is too short for a full image: then
//       the image moves to the left (hub-short, see globals.css).
// lead  the big featured card. Side by side from lg up: the image fills
//       the card's height and the text takes what's left.
// side  the two smaller featured cards, built the same way.
type CardLayout = "grid" | "hub" | "lead" | "side";

const LAYOUT: Record<
  CardLayout,
  {
    card: string;
    cover: string;
    body: string;
    meta: string;
    kind: string;
    title: string;
    pitch: string;
    tags: string;
    codeLink: string;
    sizes: string;
  }
> = {
  grid: {
    card: "",
    cover: "w-full",
    body: "",
    meta: "",
    kind: "",
    title: "truncate text-[15px] text-ink",
    pitch: "line-clamp-2 min-h-[2lh] text-[12.5px]",
    tags: "",
    codeLink: "",
    sizes: "(max-width: 700px) 100vw, 340px",
  },
  hub: {
    card: "hub-short:flex-row hub-short:gap-3",
    cover: "w-full hub-short:w-[40%] hub-short:shrink-0 hub-short:self-center",
    body: "hub-short:min-w-0 hub-short:justify-center hub-short:px-0 hub-short:pt-0",
    meta: "hub-short:pr-7",
    kind: "hub-short:hidden",
    title: "truncate text-[15px] text-ink",
    pitch: "line-clamp-2 min-h-[2lh] text-[12.5px]",
    tags: "hub-tight:hidden",
    codeLink: "hub-short:top-2.5 hub-short:right-2.5 hub-short:h-6 hub-short:w-6",
    sizes: "(max-width: 900px) 100vw, 340px",
  },
  lead: {
    card: "lg:row-span-2 lg:flex-row lg:gap-4",
    cover: "w-full lg:h-full lg:w-auto lg:shrink-0",
    body: "lg:min-w-0 lg:justify-center lg:gap-2 lg:px-0 lg:pt-0 lg:pr-1.5",
    meta: "lg:pr-9",
    kind: "lg:hidden",
    title: "truncate text-[15px] text-ink lg:line-clamp-2 lg:whitespace-normal lg:text-[26px] lg:leading-[1.1] lg:text-accent",
    pitch: "line-clamp-2 min-h-[2lh] text-[12.5px] lg:line-clamp-3 lg:min-h-0 lg:text-[14px] lg:[@media(max-height:820px)]:line-clamp-2",
    tags: "lg:mt-0 lg:line-clamp-2 lg:whitespace-normal lg:[@media(max-height:820px)]:line-clamp-1",
    codeLink: "lg:top-2.5 lg:right-2.5",
    sizes: "(max-width: 768px) 100vw, 400px",
  },
  side: {
    card: "lg:min-h-0 lg:flex-row lg:gap-3",
    cover: "w-full lg:h-full lg:w-auto lg:shrink-0",
    body: "lg:min-h-0 lg:min-w-0 lg:justify-center lg:overflow-hidden lg:px-0 lg:pt-0",
    meta: "lg:pr-9",
    kind: "lg:hidden",
    title: "truncate text-[15px] text-ink",
    pitch: "line-clamp-2 min-h-[2lh] text-[12.5px] lg:min-h-0 lg:[@media(max-height:820px)]:line-clamp-1",
    tags: "lg:hidden",
    codeLink: "lg:top-2.5 lg:right-2.5 lg:h-6 lg:w-6",
    sizes: "(max-width: 768px) 100vw, 340px",
  },
};

export function ProjectCard({
  project,
  layout = "grid",
  priority,
  onNav,
}: {
  project: Project;
  layout?: CardLayout;
  priority?: boolean;
  onNav?: () => void;
}) {
  const { locale, t } = useLocale();
  const l = LAYOUT[layout];
  const color = CATEGORY_COLOR[project.category];
  const github = project.url ? isGithubUrl(project.url) : false;

  return (
    <article
      data-sound-hover="projectHover"
      className={`group relative flex min-w-0 flex-col gap-1.5 rounded-[24px] border border-line [background:var(--card-deep)] [backdrop-filter:blur(22px)] p-2.5 transition-colors hover:border-line-hot ${l.card}`}
    >
      <Link
        href={`/work/${project.slug}`}
        onClick={onNav}
        aria-label={localize(project.title, locale)}
        className="absolute inset-0 z-0 rounded-[24px] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
      />
      <div className="pointer-events-none contents">
        {/* Dashed placeholder fallback — same convention as the
            project's own page, so a card can exist before its cover. */}
        <div
          className={`relative flex aspect-[2080/1280] items-center justify-center overflow-hidden rounded-[14px] border border-line bg-bg p-2 text-center font-mono text-[11px] text-muted ${
            project.heroImage ? "" : "border-dashed"
          } ${l.cover}`}
        >
          {project.heroImage ? (
            <ThemeCoverImage
              srcDark={project.heroImage}
              srcLight={project.heroImageLight}
              alt=""
              sizes={l.sizes}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              priority={priority}
            />
          ) : (
            <span>[ img: {project.slug}/cover.png ]</span>
          )}
        </div>

        <div className={`flex flex-1 flex-col gap-1 px-1.5 pt-1 ${l.body}`}>
          <div
            className={`flex min-w-0 items-center gap-2 overflow-hidden font-mono text-[11px] whitespace-nowrap text-muted ${
              project.url ? l.meta : ""
            }`}
          >
            <span
              className="rounded-full border px-2 py-0.5 text-[10px] tracking-[0.06em] uppercase"
              style={{ borderColor: color, color }}
            >
              {t.work[CATEGORY_LABEL_KEY[project.category]]}
            </span>
            <span className={`min-w-0 truncate ${l.kind}`}>{localize(project.kindLabel, locale)}</span>
            <span className="shrink-0">{project.years}</span>
            {project.featured ? (
              <span className="shrink-0" style={{ color: AMBER }} role="img" aria-label={t.work.kindFeatured}>
                ★
              </span>
            ) : null}
          </div>
          <h3 className={`leading-tight font-bold tracking-[-0.02em] ${l.title}`}>
            {localize(project.title, locale)}
          </h3>
          {project.pitch ? (
            <p className={`leading-snug text-dim ${l.pitch}`}>{localize(project.pitch, locale)}</p>
          ) : null}
          {project.tags.length ? (
            <div className={`mt-auto truncate font-mono text-[11px] text-muted ${l.tags}`}>
              {project.tags.join(" · ")}
            </div>
          ) : null}
        </div>

        {/* The round code link: on the image's top-right corner, or the
            card's own corner when the image is on the left and too small
            to share. */}
        {project.url ? (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onNav}
            aria-label={github ? t.work.viewCode : t.work.viewProject}
            className={`pointer-events-auto absolute top-[18px] right-[18px] z-10 flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors [background:var(--bg)] hover:border-line-hot ${l.codeLink}`}
          >
            {github ? <GhIcon className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
          </a>
        ) : null}
      </div>
    </article>
  );
}
