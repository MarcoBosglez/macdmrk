// All social media links
export const LINKS = {
  // The one place the site's own address is written: the QR code, the
  // share button, link previews (layout.tsx) and pingu all read it. Keep
  // the "www", since macdmrk.dev without it redirects here.
  site: "https://www.macdmrk.dev",
  instagram: "https://www.instagram.com/marcobglz/",
  instagramArt: "https://www.instagram.com/macdmrk/",
  linkedin: "https://www.linkedin.com/in/marco-bosquez/",
  github: "https://github.com/MarcoBosglez",
  email: "mark.bosglez@gmail.com",
  resume: "/resume.pdf",
  // Your Buy Me a Coffee page, like "https://buymeacoffee.com/yourname".
  // Its card on /contact stays hidden while this is empty.
  coffee: "https://buymeacoffee.com/macdmrk",
} as const satisfies Record<string, string>;
