import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

export type Illustration = {
  slug: string;
  // Display name, from TITLES or else the file name ("long_haired.png"
  // becomes "Long haired").
  title: string;
  caption: string;
  hue: number;
  width: number;
  height: number;
  image?: string;
  description?: string;
  // The category used by the gallery filter (portrait, painting, ...).
  medium: string;
  // Tool/medium line in the viewer, "digital" unless TOOLS says otherwise.
  tool: string;
  year?: string;
  // object-position for the gallery tile's crop, when the subject isn't
  // centred (a face near the top, for instance).
  focus?: string;
};

// The gallery scans public/illustrations at build time — drop an image
// in that folder and it appears (slug, caption and real pixel size all
// derived from the file). The two maps below are the only hand-authored
// bits, keyed by the auto-generated slug: an optional one-line blurb,
// and the medium label.
const DESCRIPTIONS: Record<string, string> = {};

const MEDIUMS: Record<string, string> = {
  "angel-painting": "painting",
  "august-practice": "painting",
  "beautiful-tree": "painting",
  grace: "portrait",
  "long-haired": "portrait",
  portrait: "portrait",
  him: "oc",
  "him-2": "oc",
  hole: "concept",
  "july-practice": "painting",
  magic: "concept",
  "portrait-girl": "portrait",
  tomato: "painting",
  "angel-born-in-hell": "concept",
  middlefinger: "portrait",
  soldier: "portrait",
  blueguy: "painting",
  "fall-thoughts": "concept",
  "gyaru-hat": "portrait",
  hair: "portrait",
};

// Optional per-piece details for the viewer. Empty until filled in; a
// missing year simply isn't shown.
const TITLES: Record<string, string> = {};
const YEARS: Record<string, string> = {};
const TOOLS: Record<string, string> = {};

// Where the tile crop should anchor, for pieces whose subject sits off
// centre. The viewer always shows the whole image.
const FOCUS: Record<string, string> = {
  him: "50% 15%",
  grace: "50% 20%",
};

function titleFromSlug(slug: string): string {
  const match = slug.match(/^(.*?)-(\d+)$/);
  const base = (match ? match[1] : slug).replace(/-/g, " ");
  const title = base.charAt(0).toUpperCase() + base.slice(1);
  return match ? `${title} (${match[2]})` : title;
}

const ILLUSTRATIONS_DIR = path.join(process.cwd(), "public", "illustrations");
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Placeholder-gradient color for edge case where an entry has no image
function hueFromString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  return hash % 360;
}

function readIllustrations(): Illustration[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(ILLUSTRATIONS_DIR, { withFileTypes: true });
  } catch {
    return [];
  }

  const files = entries
    .filter((entry) => entry.isFile() && IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => {
      const filePath = path.join(ILLUSTRATIONS_DIR, entry.name);
      return { name: entry.name, filePath, mtimeMs: fs.statSync(filePath).mtimeMs };
    })
    // Newest first
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  const seenSlugs = new Map<string, number>();

  return files.map(({ name, filePath }) => {
    const baseSlug = slugify(name.replace(/\.[^.]+$/, ""));
    const seenCount = seenSlugs.get(baseSlug) ?? 0;
    seenSlugs.set(baseSlug, seenCount + 1);
    // Two source filenames can slugify to the same string (e.g. "him.png"
    // and "him_.png" both become "him") — slug doubles as the id used to
    // look up/open a specific illustration, so a collision would make one
    // of them unreachable. Suffix repeats to keep every slug unique.
    const slug = seenCount === 0 ? baseSlug : `${baseSlug}-${seenCount + 1}`;

    let width = 1000;
    let height = 1000;
    try {
      const dimensions = imageSize(new Uint8Array(fs.readFileSync(filePath)));
      width = dimensions.width;
      height = dimensions.height;
    } catch (err) {
      console.warn(`illustrations: couldn't read dimensions for ${name}`, err);
    }

    return {
      slug,
      title: TITLES[slug] ?? titleFromSlug(slug),
      caption: name,
      hue: hueFromString(name),
      width,
      height,
      image: `/illustrations/${encodeURIComponent(name)}`,
      description: DESCRIPTIONS[slug] ?? "",
      medium: MEDIUMS[slug] ?? "digital",
      tool: TOOLS[slug] ?? "digital",
      year: YEARS[slug],
      focus: FOCUS[slug],
    };
  });
}

export const ILLUSTRATIONS: Illustration[] = readIllustrations();
