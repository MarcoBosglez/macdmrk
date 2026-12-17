// Helpers for the case-study pages (/work/<slug>): picking a language,
// and turning a project's data into the list of slides the page and its
// nav both use.

import { DICTIONARIES, type Locale } from "@/lib/i18n/dictionaries";
import type { AsideBlock, Copy, CopyList, Project, ProjectSection } from "@/lib/data/projects";

/** Picks the locale's copy, falling back to English when it's empty or missing. */
export function pick(c: Copy | undefined, locale: Locale): string {
  if (!c) return "";
  return (locale === "es" ? c.es : c.en) || c.en;
}
export function pickList(c: CopyList | undefined, locale: Locale): string[] {
  if (!c) return [];
  const list = locale === "es" ? c.es : c.en;
  return list && list.length ? list : c.en;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** A slide with its anchor ("#s-idea") and number ("02"). */
export type Slide = Omit<ProjectSection, "aside"> & { anchor: string; num: string; asides: AsideBlock[] };

/** Every slide of a case study, in order: its visible sections, then its outcome. */
export function resolveSlides(project: Project): Slide[] {
  const { sections = [], outcome } = project;
  const all: ProjectSection[] = sections.filter((s) => !s.hidden);
  if (outcome) {
    all.push({
      id: "outcome",
      kicker: { en: DICTIONARIES.en.work.outcomeLabel, es: DICTIONARIES.es.work.outcomeLabel },
      title: outcome.title,
      body: outcome.body,
      aside: outcome.stats ? { type: "stats", items: outcome.stats } : undefined,
    });
  }

  const used = new Set<string>();
  return all.map(({ aside, ...s }, i) => {
    // Prefix keeps anchors from colliding with page/chrome element ids.
    let anchor = `s-${s.id || slugify(s.kicker.en) || String(i + 1)}`;
    while (used.has(anchor)) anchor += "-2";
    used.add(anchor);
    return {
      ...s,
      anchor,
      num: String(i + 1).padStart(2, "0"),
      asides: aside ? (Array.isArray(aside) ? aside : [aside]) : [],
    };
  });
}
