"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink } from "lucide-react";
import { GhIcon } from "@/components/chrome/link-icons";
import { useLocale } from "@/components/providers/locale-provider";
import { useSound } from "@/components/providers/sound-provider";
import { localize, type Locale, type Dictionary } from "@/lib/i18n/dictionaries";
import { ViewPane } from "@/components/chrome/view-pane";
import { ThemeCoverImage } from "@/components/work/theme-cover-image";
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
const BLUE = "#7fb2ff";
const AMBER = "var(--amber)";
const CATEGORY_COLOR: Record<ProjectCategory, string> = {
  personal: "var(--accent)",
  academic: BLUE,
  professional: AMBER,
};
const CATEGORY_LABEL_KEY: Record<ProjectCategory, keyof Dictionary["work"]> = {
  personal: "kindPersonal",
  academic: "kindAcademic",
  professional: "kindProfessional",
};

const PER_PAGE = 4;

type Filter = "all" | ProjectCategory;
const FILTERS: Filter[] = ["all", "personal", "academic", "professional"];

// One "filter" button that opens a short menu, instead of a row of
// chips: the chips looked like page tabs, so visitors clicked them
// looking for page 2. The pages now have their own labeled control.
function FilterMenu({
  value,
  onChange,
  labelFor,
  countFor,
  filterLabel,
}: {
  value: Filter;
  onChange: (f: Filter) => void;
  labelFor: (f: Filter) => string;
  countFor: (f: Filter) => number;
  filterLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // While open: a click outside or Escape closes it, and focus starts on
  // the current choice.
  useEffect(() => {
    if (!open) return;
    itemRefs.current[FILTERS.indexOf(value)]?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, value]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = itemRefs.current.findIndex((el) => el === document.activeElement);
    const next = (i + (e.key === "ArrowDown" ? 1 : -1) + FILTERS.length) % FILTERS.length;
    itemRefs.current[next]?.focus();
  };

  const filtered = value !== "all";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-8 items-center gap-2 rounded-full border px-3 font-mono text-[11px] transition-colors hover:border-line-hot ${
          filtered || open ? "border-accent" : "border-line"
        }`}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-muted">
          <path d="M3 5h18M6 12h12M10 19h4" />
        </svg>
        <span className="text-muted">{filterLabel}:</span>
        <span className={filtered ? "text-accent" : "text-ink"}>{labelFor(value)}</span>
        <span className="text-muted">{countFor(value)}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`text-muted transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={filterLabel}
          onKeyDown={onMenuKeyDown}
          className="absolute left-0 top-full z-20 mt-1.5 flex min-w-[190px] flex-col gap-0.5 rounded-[14px] border border-line p-1 shadow-[0_14px_34px_rgba(0,0,0,0.35)] [background:var(--bg)]"
        >
          {FILTERS.map((f, i) => {
            const active = f === value;
            return (
              <button
                key={f}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setOpen(false);
                  buttonRef.current?.focus();
                  if (!active) onChange(f);
                }}
                className={`flex items-center justify-between gap-4 rounded-[10px] px-2.5 py-1.5 text-left font-mono text-[12px] transition-colors hover:bg-wash focus-visible:bg-wash focus-visible:outline-none ${
                  active ? "text-accent" : "text-dim hover:text-ink"
                }`}
              >
                <span>
                  <span aria-hidden="true" className={`inline-block w-4 ${active ? "" : "invisible"}`}>
                    ✓
                  </span>
                  {labelFor(f)}
                </span>
                <span className="text-muted">{countFor(f)}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function CategoryPill({ category, label }: { category: ProjectCategory; label: string }) {
  const color = CATEGORY_COLOR[category];
  return (
    <span
      className="rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] uppercase"
      style={{ borderColor: color, color }}
    >
      {label}
    </span>
  );
}

// Image with a dashed placeholder fallback — same convention as the
// project's own page, so a card can exist before its cover does. The
// caller sizes it through `className` (an aspect ratio when stacked on
// phones, a height tied to the window on desktop). `children` sits on
// top of the image: the cards put their small code link there instead
// of spending a whole row on it.
function Cover({
  project,
  className = "",
  sizes,
  priority,
  children,
}: {
  project: Project;
  className?: string;
  sizes: string;
  priority?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-[14px] border bg-bg p-2 text-center font-mono text-[11px] text-muted ${className}`}
      style={{
        borderStyle: project.heroImage ? "solid" : "dashed",
        borderColor: "var(--line)",
      }}
    >
      {project.heroImage ? (
        // Every cover is a 2080×1280 illustration and every card gives
        // its box that same shape (aspect-[2080/1280]), so object-cover
        // normally crops nothing. The box only changes shape on very
        // short windows, where a featured card's max-h-full caps it:
        // there cover trims a sliver off the edges instead of shrinking
        // the art inside a box that's too big for it.
        <ThemeCoverImage
          srcDark={project.heroImage}
          srcLight={project.heroImageLight}
          alt=""
          sizes={sizes}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          priority={priority}
        />
      ) : (
        <span>[ img: {project.slug}/cover.png ]</span>
      )}
      {children}
    </div>
  );
}

function CodeLink({
  project,
  className,
  onClick,
  children,
}: {
  project: Project;
  className: string;
  onClick: () => void;
  children?: React.ReactNode;
}) {
  if (!project.url) return null;
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      aria-label={children ? undefined : isGithubUrl(project.url) ? "View code" : "View project"}
      className={className}
    >
      {isGithubUrl(project.url) ? <GhIcon className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
      {children}
    </a>
  );
}

// The round code link that sits in the top-right corner of a cover.
const COVER_LINK =
  "pointer-events-auto absolute top-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors [background:var(--bg)] hover:border-line-hot";

function LeadCard({ project, locale, t, onNav }: { project: Project; locale: Locale; t: Dictionary; onNav: () => void }) {
  return (
    <article
      data-sound-hover="projectHover"
      className="group relative flex min-w-0 flex-col gap-3 rounded-[24px] border border-line [background:var(--card-deep)] [backdrop-filter:blur(22px)] p-2.5 transition-colors hover:border-line-hot md:flex-[3_1_0] md:flex-row md:gap-4"
    >
      <Link
        href={`/work/${project.slug}`}
        onClick={onNav}
        aria-label={localize(project.title, locale)}
        className="absolute inset-0 z-0 rounded-[24px] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
      />
      <div className="pointer-events-none contents">
        <Cover
          project={project}
          // A fixed share of the card's width, at the art's own shape,
          // centered in the row. Sizing it from the row's height instead
          // let it grow to ~2/3 of the card and squeezed the text into a
          // narrow column. max-h-full only matters on very short windows,
          // where it trims the art a little rather than overflowing.
          className="aspect-[2080/1280] w-full md:max-h-full md:w-[52%] md:shrink-0 md:self-center"
          sizes="(max-width: 900px) 100vw, 360px"
          priority
        >
          <CodeLink project={project} onClick={onNav} className={COVER_LINK} />
        </Cover>
        <div className="flex min-w-0 flex-col gap-2 px-2 pb-1 md:flex-1 md:justify-center md:overflow-hidden md:px-0 md:py-1.5 md:pr-1.5">
          {/* One line: the pill and year stay, a long role truncates. */}
          <div className="flex min-w-0 items-center gap-2.5 font-mono text-[11px] whitespace-nowrap text-muted">
            <span className="shrink-0">
              <CategoryPill category={project.category} label={t.work[CATEGORY_LABEL_KEY[project.category]]} />
            </span>
            <span className="shrink-0">{project.years}</span>
            {project.role ? <span className="min-w-0 truncate text-accent">{localize(project.role, locale)}</span> : null}
          </div>
          <h3
            className="line-clamp-2 text-accent"
            style={{ fontSize: "clamp(22px, 2vw, 28px)", lineHeight: 1.1, fontWeight: 700, letterSpacing: "-0.03em" }}
          >
            {localize(project.title, locale)}
          </h3>
          {project.pitch ? (
            <p className="line-clamp-2 text-[14px] leading-snug text-dim">{localize(project.pitch, locale)}</p>
          ) : null}
          {/* Tags wrap, and the row is one chip tall: a tag that doesn't
              fit drops to a hidden second line instead of being cut off
              mid-word. */}
          <div className="flex h-[26px] flex-wrap gap-1.5 overflow-hidden font-mono text-[11px] whitespace-nowrap">
            {project.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full bg-wash px-2.5 py-1 text-accent">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

// Stacked on phones; on desktop the image sits on the left and the
// text on the right, so two of these fit beside the lead card in a
// short row.
function SideCard({ project, locale, t, onNav }: { project: Project; locale: Locale; t: Dictionary; onNav: () => void }) {
  return (
    <article
      data-sound-hover="projectHover"
      className="group relative flex min-h-0 flex-1 flex-col gap-2 rounded-[24px] border border-line [background:var(--card-deep)] [backdrop-filter:blur(22px)] p-2.5 transition-colors hover:border-line-hot md:flex-row md:gap-3"
    >
      <Link
        href={`/work/${project.slug}`}
        onClick={onNav}
        aria-label={localize(project.title, locale)}
        className="absolute inset-0 z-0 rounded-[24px] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
      />
      <div className="pointer-events-none contents">
        <Cover
          project={project}
          // Centered, not stretched: stretched to the card's height the
          // box became taller than the art and the image floated in it.
          className="aspect-[2080/1280] w-full md:max-h-full md:w-[38%] md:shrink-0 md:self-center"
          sizes="(max-width: 900px) 100vw, 180px"
        >
          <CodeLink project={project} onClick={onNav} className={COVER_LINK} />
        </Cover>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-center gap-1 overflow-hidden px-1.5 md:px-0 md:pr-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
            <CategoryPill category={project.category} label={t.work[CATEGORY_LABEL_KEY[project.category]]} />
            <span>{project.years}</span>
          </div>
          <h3 className="line-clamp-2 text-[16px] leading-tight font-bold text-ink [@media(max-height:820px)]:line-clamp-1" style={{ letterSpacing: "-0.02em" }}>
            {localize(project.title, locale)}
          </h3>
          {project.pitch ? (
            <p className="line-clamp-2 text-[12.5px] leading-snug text-dim [@media(max-height:820px)]:line-clamp-1">{localize(project.pitch, locale)}</p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function GridCard({ project, locale, t, onNav }: { project: Project; locale: Locale; t: Dictionary; onNav: () => void }) {
  return (
    <article
      data-sound-hover="projectHover"
      className="group relative flex flex-col gap-1.5 rounded-[24px] border border-line [background:var(--card-deep)] [backdrop-filter:blur(22px)] p-2.5 transition-colors hover:border-line-hot"
    >
      <Link
        href={`/work/${project.slug}`}
        onClick={onNav}
        aria-label={localize(project.title, locale)}
        className="absolute inset-0 z-0 rounded-[24px] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
      />
      <div className="pointer-events-none contents">
        <Cover
          project={project}
          className="aspect-[2080/1280] w-full"
          sizes="(max-width: 700px) 100vw, 340px"
        >
          <CodeLink project={project} onClick={onNav} className={COVER_LINK} />
        </Cover>
        <div className="flex flex-1 flex-col gap-1 px-1.5 pt-1">
          <div className="flex min-w-0 items-center gap-2 overflow-hidden font-mono text-[11px] whitespace-nowrap text-muted">
            <CategoryPill category={project.category} label={t.work[CATEGORY_LABEL_KEY[project.category]]} />
            <span className="min-w-0 truncate">{localize(project.kindLabel, locale)}</span>
            <span className="shrink-0">{project.years}</span>
            {project.featured ? (
              <span className="shrink-0" style={{ color: AMBER }} aria-label="Featured">★</span>
            ) : null}
          </div>
          <h3 className="truncate text-[15px] leading-tight font-bold text-ink" style={{ letterSpacing: "-0.02em" }}>
            {localize(project.title, locale)}
          </h3>
          {project.pitch ? (
            <p className="line-clamp-2 min-h-[2lh] text-[12.5px] leading-snug text-dim">{localize(project.pitch, locale)}</p>
          ) : null}
          {project.tags.length ? (
            <div className="mt-auto truncate font-mono text-[11px] text-muted">
              {project.tags.join(" · ")}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

const gridSlideVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 48 : -48 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -48 : 48 }),
};

// The work browser: a ★ Featured row (big lead card + up to two side
// cards, newest first among the featured ones) above a filtered,
// paginated grid of everything, also newest first. Ported structurally
// from the client's own "design I" reference and reskinned onto this
// site's tokens.
export function WorkView({ projects }: { projects: Project[] }) {
  const { locale, t } = useLocale();
  const { playClick } = useSound();
  const [filter, setFilter] = useState<"all" | ProjectCategory>("all");
  const [page, setPage] = useState(0);
  // +1 slides the incoming grid in from the right (moving forward),
  // -1 from the left (moving back) — set right before every page/filter
  // change so the very next render's enter animation picks it up.
  const [direction, setDirection] = useState(1);

  // Newest startYear first; ties (e.g. several WIPs sharing a year) keep
  // their original array order since Array#sort is stable.
  const sorted = useMemo(
    () => [...projects].sort((a, b) => b.startYear - a.startYear),
    [projects]
  );

  const featured = useMemo(() => sorted.filter((p) => p.featured), [sorted]);
  const [lead, ...side] = featured;

  const matching = useMemo(
    () => (filter === "all" ? sorted : sorted.filter((p) => p.category === filter)),
    [sorted, filter]
  );
  const pageCount = Math.max(1, Math.ceil(matching.length / PER_PAGE));
  const current = Math.min(page, pageCount - 1);
  const start = current * PER_PAGE;
  const visible = matching.slice(start, start + PER_PAGE);

  const countFor = (f: "all" | ProjectCategory) =>
    f === "all" ? projects.length : projects.filter((p) => p.category === f).length;

  const onNav = () => playClick("nav");
  const goToPage = (n: number) => {
    playClick("nav");
    setDirection(n >= current ? 1 : -1);
    setPage(n);
  };

  return (
    <ViewPane>
      <div className="flex w-full max-w-[1100px] flex-col gap-5">
        {/* ---------- featured ---------- */}
        {lead ? (
          <section>
            <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.1em]">
              <h2 className="m-0 font-bold" style={{ color: AMBER }}>
                ★ {t.work.kindFeatured.toUpperCase()}
              </h2>
              <span className="h-px flex-1 bg-line-soft" />
              <span className="text-muted">
                {featured.length} {t.work.projectsSuffix}
              </span>
            </div>

            {/* On desktop the row's height follows the window, so the whole
                page fits on one screen; stacked on phones it just flows. */}
            <div className="flex flex-col gap-4 md:h-[clamp(190px,calc(100dvh-580px),320px)] md:flex-row">
              <LeadCard project={lead} locale={locale} t={t} onNav={onNav} />
              {side.length > 0 ? (
                <div className="flex min-w-0 flex-col gap-4 md:flex-[2_1_0]">
                  {side.slice(0, 2).map((p) => (
                    <SideCard key={p.slug} project={p} locale={locale} t={t} onNav={onNav} />
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* ---------- all work ---------- */}
        <section>
          <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.1em]">
            <h2 className="m-0 font-bold text-accent">{t.work.allWorkLabel.toUpperCase()}</h2>
            <span className="h-px flex-1 bg-line-soft" />
            <span className="text-muted">{t.work.range}</span>
          </div>

          {/* Filter on the left, pages on the right, each clearly labeled
              so one isn't mistaken for the other. */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <FilterMenu
                value={filter}
                filterLabel={t.work.filterLabel}
                labelFor={(f) => (f === "all" ? t.work.filterAll : t.work[CATEGORY_LABEL_KEY[f]])}
                countFor={countFor}
                onChange={(f) => {
                  onNav();
                  setDirection(1);
                  setFilter(f);
                  setPage(0);
                }}
              />
              <p className="m-0 font-mono text-[11px] text-muted" aria-live="polite">
                {matching.length === 0
                  ? t.work.noProjectsYet
                  : `${start + 1}–${start + visible.length} ${t.work.rangeOf} ${matching.length} ${t.work.projectsSuffix}`}
              </p>
            </div>

            {matching.length > 0 ? (
              <nav
                aria-label="Project pages"
                aria-hidden={pageCount <= 1 ? "true" : undefined}
                className={`flex items-center gap-1.5 font-mono text-[12px] ${pageCount <= 1 ? "invisible" : ""}`}
              >
                <span className="mr-1 text-[11px] text-muted">{t.work.pageLabel.toLowerCase()}</span>
                <button
                  type="button"
                  aria-label={t.work.prevPageLabel}
                  disabled={current === 0}
                  onClick={() => goToPage(current - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-line-hot disabled:cursor-default disabled:opacity-35"
                >
                  ←
                </button>
                {Array.from({ length: Math.max(pageCount, 1) }, (_, n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${t.work.pageLabel} ${n + 1}`}
                    aria-current={n === current ? "page" : undefined}
                    onClick={() => goToPage(n)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border font-bold transition-colors hover:border-line-hot"
                    style={{
                      background: n === current ? "var(--accent)" : "var(--bg)",
                      color: n === current ? "var(--bg)" : "var(--ink)",
                      borderColor: n === current ? "var(--accent)" : "var(--line)",
                    }}
                  >
                    {n + 1}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label={t.work.nextPageLabel}
                  disabled={current >= pageCount - 1}
                  onClick={() => goToPage(current + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-line-hot disabled:cursor-default disabled:opacity-35"
                >
                  →
                </button>
              </nav>
            ) : null}
          </div>

          <div className="relative overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.div
                key={`${filter}-${current}`}
                custom={direction}
                variants={gridSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="grid gap-4"
                style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}
              >
                {visible.map((p) => (
                  <GridCard key={p.slug} project={p} locale={locale} t={t} onNav={onNav} />
                ))}
                {/* Invisible filler cards pad the grid out to a full page
                    of rows, so a filter that leaves only a handful of
                    results doesn't collapse the section's height — the
                    page stays the same size whether 1 or PER_PAGE match. */}
                {visible.length > 0
                  ? Array.from({ length: Math.max(0, PER_PAGE - visible.length) }, (_, i) => (
                      <div key={`filler-${i}`} aria-hidden="true" className="invisible">
                        <GridCard project={visible[0]} locale={locale} t={t} onNav={() => {}} />
                      </div>
                    ))
                  : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      </div>
    </ViewPane>
  );
}
