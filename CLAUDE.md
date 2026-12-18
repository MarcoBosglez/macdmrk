# Project rules

## Writing site copy: no one-liners, no indicator lights

This applies to every piece of visible text you write or edit: case
studies in `src/lib/data/projects.ts`, the dictionaries in
`src/lib/i18n/dictionaries/` (both `en.ts` and `es.ts`),
`src/data/*.ts`, headlines, labels, buttons, captions, tooltips and
alt text.

- No one-line slogans or taglines. Examples to avoid:
  "Three Builders, One Mesh Format", "Simulating the fight, not just the
  winner".
- No punchlines or cute gimmicks, like a receipt line "TOTAL · 1 engineer"
  or "✂ keep your receipt".
- No "X, not just Y" contrasts, wordplay or puns.
- Headlines say plainly what the section covers ("What It Does",
  "Making It ~3x Faster"). Values state the fact ("4+ years",
  "B.S. · M.S. in progress").
- No indicator lights: no colored status dots or "●" in front of text.
  One approved exception: the pinging status dot next to "online" in
  Pingu's chat header on the hub. Don't add others.

Before you finish any task that touched copy, reread every string you
wrote against this list and rewrite any that break it. If you spot an
older string that breaks it, list it for me instead of changing it
silently.

## Layout

Try to avoid having to scroll in all main sections.

## Design system: reuse the site's pieces

These rules are for new work. Anything new (a button, a card, a
scrolling list, a panel) has to look like the rest of the site in all
three themes: dark, mint and electric. Before styling something, look
for the shared piece below and use it. Don't restyle it locally. This
includes the tools (lift log, meal log): they follow the site themes too.

Not everything has to match. Existing pieces with their own design keep
it: the hub presentation card and its social buttons, Pingu's chat, the
about portrait card, the experience receipt and the eye animation.
Don't convert existing work to the shared pieces unless I ask.

- Colours: only the theme variables in `src/styles/themes.css`
  (`--bg --card --card-deep --line --ink --ink2 --acc --accink --tbg
  --tfg --tp --amber --blue --coral --shadow`, plus `--ai-*` for
  Pingu). `--coral` is for warnings and errors. No hex or rgb
  values in components. If a colour is missing, add a variable for all
  three themes in `themes.css`. The older names (`--accent`, `--dim`,
  `--glass`…) are aliases kept for old code; new code uses the names
  above.
- Shape and spacing: `--radius-card` (24px) for cards, `--radius-inner`
  (14px) for things inside cards, `--radius-pill` for buttons and pills,
  `--control-h` (44px) for button height, `--gap` and `--gap-row` for
  spacing.
- Fonts: `--font-title` (Archivo) for headings and names, `--font-read`
  (Inter Tight) for body text, `--font-label` (JetBrains Mono) for
  labels, chips, nav, buttons and numbers.
- Scrollbars: `src/app/globals.css` styles every scrollbar on the site.
  Don't add scrollbar styles in a component. To hide one on purpose, set
  `scrollbar-width: none` and `::-webkit-scrollbar { display: none }`.
- Shared pieces live in `src/components/ui/` (import from
  `@/components/ui`):
  - `Button`: every button and button-looking link. Always a pill.
    Variants `primary` (filled accent, the main action), `secondary`
    (outlined, the default) and `ghost` (text only); sizes `md` (44px)
    and `sm` (34px); `icon` for a round icon-only button (give it an
    aria-label); `href` makes it a link, `external` opens a new tab.
  - `Card`: every panel. `tone="raised"` or `"deep"`; `inner` for a box
    inside a card; `interactive` when the whole card is a link (accent
    border on hover); `as` sets the element (`section`, `a`…).
  - `Chip`: a small label that isn't clickable (tags, stack, status).
    `accent` or `warn` (coral) for one that needs attention.
  - `Input`: every text, number and date field; `inputClass()` for a
    `<select>` or `<textarea>`.
  - `Tabs`: a row where one is selected (aria-pressed, ← and → keys).
    `look="segmented"` or `"options"`.
  - `buttonClass`, `cardClass`, `chipClass` and `inputClass` give the
    same classes for an element that can't be the component.
  - These styles sit in Tailwind's `components` layer, so a Tailwind
    class in `className` can change layout or size.

  Pass `className` for layout and spacing only, never colour, radius or
  font. If none of these fits, add a variant to the shared piece rather
  than styling one by hand.
- Focus: every control shows `outline: 2px solid var(--acc)` with
  `outline-offset: 2px` on `:focus-visible`. The shared pieces already
  do this.

Before you finish a task that added or restyled an element, check it in
all three themes, in EN and ES, and at phone width. If you find older
code that breaks these rules, list it for me instead of changing it
silently.
