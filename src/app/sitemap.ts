import type { MetadataRoute } from "next";
import { ILLUSTRATIONS } from "@/lib/data/illustrations";
import { LINKS } from "@/lib/data/links";
import { PROJECTS } from "@/lib/data/projects";

// /sitemap.xml: every public page, for Google Search Console. New
// projects and illustrations show up on the next deploy. /lift and
// /meal are private tools and stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/work",
    ...PROJECTS.map((p) => `/work/${p.slug}`),
    "/about",
    "/gallery",
    ...ILLUSTRATIONS.map((i) => `/gallery/${i.slug}`),
    "/contact",
  ];
  return paths.map((path) => ({ url: `${LINKS.site}${path}` }));
}
