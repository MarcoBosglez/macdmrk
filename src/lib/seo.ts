import type { Metadata } from "next";
import { LINKS } from "@/lib/data/links";

// What search results and link previews show for each page. Google reads
// the English version only (the language switch runs in the browser), so
// titles and descriptions here are in English.

export const SITE_NAME = "MACDMRK";
export const HOME_TITLE = "Marco Bosquez | Software Engineer";
export const HOME_DESCRIPTION =
  "Marco Bosquez is a software engineer near Seattle with 4+ years of experience and an M.S. in Computer Science in progress at DigiPen.";

const PREVIEW_IMAGE = { url: "/logo-dark.png", width: 1000, height: 1000, alt: "MACDMRK logo" };

/**
 * Metadata for one page. `path` becomes the canonical address and the
 * preview's link, so a shared project page shows that project. Next
 * replaces `openGraph`/`twitter` whole instead of merging them with the
 * layout's, which is why every field is repeated here.
 *
 * `title` gets " | Marco Bosquez" added; leave it out for the home page.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = title ? `${title} | Marco Bosquez` : HOME_TITLE;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [PREVIEW_IMAGE],
    },
    // "summary" shows the logo as the small square thumbnail beside the
    // text, which suits a round logo better than a full-width banner.
    twitter: { card: "summary", title: fullTitle, description, images: [PREVIEW_IMAGE.url] },
  };
}

/** Structured data for the home page: who the site is about, for Google. */
export const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${LINKS.site}/#website`,
      url: LINKS.site,
      name: "Marco Bosquez",
      alternateName: SITE_NAME,
      about: { "@id": `${LINKS.site}/#marco` },
    },
    {
      "@type": "Person",
      "@id": `${LINKS.site}/#marco`,
      name: "Marco Bosquez",
      alternateName: ["Marco A. Bosquez", SITE_NAME],
      url: LINKS.site,
      jobTitle: "Software Engineer",
      alumniOf: { "@type": "CollegeOrUniversity", name: "Tecnológico de Monterrey" },
      affiliation: { "@type": "CollegeOrUniversity", name: "DigiPen Institute of Technology" },
      sameAs: [LINKS.linkedin, LINKS.github, LINKS.instagram, LINKS.instagramArt],
    },
  ],
};
