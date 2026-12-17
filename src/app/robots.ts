import type { MetadataRoute } from "next";
import { LINKS } from "@/lib/data/links";

// /robots.txt. /lift and /meal aren't blocked here on purpose: they carry
// a noindex tag, and Google has to be able to open a page to see it.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${LINKS.site}/sitemap.xml`,
  };
}
