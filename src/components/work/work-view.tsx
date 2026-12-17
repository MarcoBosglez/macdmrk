"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale } from "@/components/providers/locale-provider";
import { useSound } from "@/components/providers/sound-provider";
import { ViewPane } from "@/components/chrome/view-pane";
import { CATEGORY_LABEL_KEY, ProjectCard } from "@/components/work/project-card";
import type { Project, ProjectCategory } from "@/lib/data/projects";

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
  const { t } = useLocale();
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

  const bento = featured.length >= 3;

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
        {featured.length > 0 ? (
          <section>
            <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.1em]">
              <h2 className="m-0 font-bold" style={{ color: "var(--amber)" }}>
                ★ {t.work.kindFeatured.toUpperCase()}
              </h2>
              <span className="h-px flex-1 bg-line-soft" />
              <span className="text-muted">
                {featured.length} {t.work.projectsSuffix}
              </span>
            </div>

            {/* From lg up: the newest one big, the next two stacked
                beside it. The covers fill their card's height, so the
                row's height also sets how wide they are: it follows the
                window's height to keep the page on one screen, and its
                width (22vw, 264px at most) to leave the text enough
                room. Anything but three featured projects, or a
                narrower window, gets equal cards. */}
            <div
              className={`grid gap-4 md:grid-cols-3 ${
                bento
                  ? "lg:h-[clamp(190px,min(calc(100dvh-580px),22vw),264px)] lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-2"
                  : ""
              }`}
            >
              {featured.slice(0, 3).map((p, i) => (
                <ProjectCard
                  key={p.slug}
                  project={p}
                  layout={!bento ? "grid" : i === 0 ? "lead" : "side"}
                  priority={i === 0}
                  onNav={onNav}
                />
              ))}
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
                  <ProjectCard key={p.slug} project={p} onNav={onNav} />
                ))}
                {/* Invisible filler cards pad the grid out to a full page
                    of rows, so a filter that leaves only a handful of
                    results doesn't collapse the section's height — the
                    page stays the same size whether 1 or PER_PAGE match. */}
                {visible.length > 0
                  ? Array.from({ length: Math.max(0, PER_PAGE - visible.length) }, (_, i) => (
                      <div key={`filler-${i}`} aria-hidden="true" className="invisible">
                        <ProjectCard project={visible[0]} />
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
