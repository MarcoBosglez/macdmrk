import type { Localized } from "@/lib/i18n/dictionaries";
import { LINKS } from "@/lib/data/links";

// Case-study data for /work and /work/<slug>.
//
// Two halves:
//   1. Identity/listing fields (slug, category, featured, title,
//      kindLabel, years, startYear, tags, links, hero, pitch). These
//      drive /work's grid, the hub's Featured row and the hero of each
//      case study. slug/category/title/kindLabel/years/startYear/tags
//      are required; the rest is optional.
//   2. The case study, top to bottom: `timeline`, `status`, `team` and
//      `stack` make the band under the hero, `story` the question and
//      answer cards, each entry of `sections` is one slide, and
//      `outcome` is the last one. Every part only shows when its data
//      exists. 2.5d-navmesh uses all of them, so copy from there.
//
// A slide is a kicker ("02 · IDEA"), a title, a `body` on the left and
// one or more `aside`s on the right (see AsideBlock). A slide can also
// have a list of `blocks` (prose, bullets, images, code…), which the
// page arranges by itself: text on the left and the image, note or goals
// that go with it on the right.
//
// Spanish copy: anywhere below that takes `Copy`, `es` is optional and
// an empty/missing `es` falls back to `en`, so you can write English
// first and translate later.
//
// Prose formatting (any `text` field, see components/work/rich-text.tsx):
// `\n` starts a paragraph, "- " at the start of a line makes a bullet,
// "> " at the start of a line makes a quote card,
// URLs become links, and ASCII reactions like <3 get coloured.
//
// Turning things off without deleting them: put `hidden: true` on a
// section or on a single block.

export type ProjectCategory = "personal" | "academic" | "professional";

/** One piece of copy; `es` is optional and falls back to `en`. */
export type Copy = { en: string; es?: string };
/** A list per language; an empty/missing `es` falls back to `en`. */
export type CopyList = { en: string[]; es?: string[] };

// An image, treated as part of the explanation: it keeps its own
// aspect ratio (no cropping), opens full size on click, and gets a
// numbered caption ("fig. 02 — <caption>"). Say in the caption what the
// reader should notice. `alt` (screen-reader text) defaults to it.
export type ProjectFigure = {
  src: string;
  caption?: Copy;
  alt?: Copy;
};

// The building blocks of a section. Mix and repeat them freely; they
// render top to bottom in the order you list them.
export type ProjectBlock = { hidden?: boolean } & (
  /** Paragraphs of prose. */
  | { type: "text"; text: Copy }
  /** A bullet list. `style`: "check" ✓ (default), "dot" •, "arrow" →, "number" 01. */
  | { type: "bullets"; items: CopyList; title?: Copy; style?: "check" | "dot" | "arrow" | "number" }
  /** Numbered cards in a grid. Good for phases or a short process. */
  | { type: "steps"; items: CopyList; title?: Copy }
  /** A vertical timeline. `when` is shown as-is ("2020", "Spring 2025"). */
  | { type: "timeline"; items: { when: string; text: Copy }[]; title?: Copy }
  /** Red "before" / green "goal" strip. `goal` can be a list (shows as bullets). */
  | { type: "beforeAfter"; before?: Copy; goal?: Copy | CopyList; beforeLabel?: Copy; goalLabel?: Copy }
  /** Problem → fix pairs. */
  | { type: "challenges"; items: { problem: Copy; fix: Copy }[] }
  /** Big numbers with a small label each. */
  | { type: "stats"; items: { value: string; label: Copy }[] }
  /** A full-width image (see ProjectFigure). */
  // `size` caps the width: "full" (default) for wide screenshots,
  // "medium" / "small" for square or tall ones that would fill the screen.
  | ({ type: "figure"; size?: "full" | "medium" | "small" } & ProjectFigure)
  /**
   * Several images shown one at a time with previous/next buttons, e.g. a
   * slide deck. `aspect` is the shape they all share, e.g. "1600 / 820".
   */
  | { type: "slides"; title: Copy; aspect: string; items: { src: string; caption: Copy }[] }
  /** A highlighted note. `tone`: "note" (blue, default), "win" (green), "warn" (amber). */
  | { type: "callout"; text: Copy; title?: Copy; tone?: "note" | "win" | "warn" }
  /** A code snippet, shown as-is. `file` is a small label above it, e.g. "src/lib/sound.ts". */
  | { type: "code"; code: string; file?: string; caption?: Copy }
  /** A pulled quote. */
  | { type: "quote"; text: Copy; by?: string }
  /**
   * A live demo page in a frame. Two ways to size it:
   *  - a page from /public (same site): leave out `aspect` and the frame
   *    grows to fit its content. With `channel`, the site's light/dark
   *    theme is sent to it as a message of that type (the A* demo
   *    listens for "astar"). `height` is the placeholder until it loads.
   *  - any other page (e.g. GitHub Pages): set `aspect`, e.g. "16/9",
   *    and the frame keeps that shape at the full width.
   * `allow` is passed through to the frame, e.g. "autoplay; fullscreen".
   */
  | {
      type: "demo";
      src: string;
      title: Copy;
      channel?: string;
      aspect?: string;
      allow?: string;
      height?: number;
      caption?: Copy;
    }
);

// One image of a process step. `crop` is the part of the file to show,
// in the file's own pixels: [left, top, width, height]. The full image
// still opens on click.
export type StepPanel = {
  src: string;
  /** The file's real size in pixels: [width, height]. */
  size: [number, number];
  crop?: [number, number, number, number];
  /** Short name next to its letter: "(a) one edge per wall side". */
  label: Copy;
  /** Overrides the figure's caption while this panel is showing. */
  caption?: Copy;
};

// A figure of a process step. With two or more panels it gets an
// (a)/(b) switch. `name` is only needed when a step has several figures.
export type StepFigure = { name?: Copy; panels: StepPanel[]; caption?: Copy };

export type ProcessStep = {
  /** Short name on the tab. */
  tab: Copy;
  title: Copy;
  bullets: CopyList;
  figures?: StepFigure[];
  /** Problem → fix rows, shown instead of a figure. */
  fixes?: { problem: Copy; fix: Copy }[];
};

// What sits on the right of a slide. "demo" and "steps" are bigger and
// arrange the whole slide.
export type AsideBlock =
  /** A terminal box with "+ goals:" and a bullet list. */
  | { type: "goals"; items: CopyList; title?: Copy }
  /** Small tiles side by side. */
  | { type: "compare"; items: { name: Copy; text: Copy }[]; title?: Copy }
  /** A drawing made in code, by name (see components/case-study/diagrams.tsx). */
  | { type: "diagram"; name: "hill-cost" }
  /** A highlighted note. */
  | { type: "note"; text: Copy; title?: Copy }
  /** One card per person in `team.members`. */
  | { type: "people" }
  /** Big numbers with a small label each. */
  | { type: "stats"; items: { value: string; label: Copy }[] }
  /** An image with a caption. */
  | ({ type: "figure"; side?: "left" | "right" } & ProjectFigure)
  /** Several images, one at a time (same as the `slides` block). */
  | { type: "slides"; title: Copy; aspect: string; items: { src: string; caption: Copy }[] }
  /** The interactive navmesh demo, with its controls drawn by the page. */
  | { type: "demo"; name: "navmesh"; src: string; title: Copy }
  /** A process with one tab per step. `shipped` is the row of chips under it. */
  | { type: "steps"; items: ProcessStep[]; shipped?: CopyList };

export type ProjectSection = {
  /** Short name: the "02 · <kicker>" tag and its entry in the nav. */
  kicker: Copy;
  /** The big heading of the slide. */
  title?: Copy;
  /** Text on the left of the slide (rich text, see the top of this file). */
  body?: Copy;
  /** What goes on the right: one block, or several stacked. */
  aside?: AsideBlock | AsideBlock[];
  /** Mixed content, arranged by the page. Shows under `body` if both are set. */
  blocks?: ProjectBlock[];
  /** Anchor for links (#s-<id>). Defaults to the English kicker, slugified. */
  id?: string;
  hidden?: boolean;
};

export type Milestone = {
  label: Copy;
  date?: Copy;
  /** "now" is the latest one reached; the line is filled up to it. */
  state: "done" | "now" | "todo";
};

export type TeamMember = {
  name: string;
  url?: string;
  /** Letter on the avatar. */
  initial: string;
  /** What they did (rich text). */
  role: Copy;
  isMe?: boolean;
};

export type StackItem = { name: string; kind: "field" | "algorithm" | "technique" | "language" };

export type Project = {
  slug: string;
  // Filter group on /work; "featured" is a separate flag below, not a
  // category of its own — a featured project still needs a real one.
  category: ProjectCategory;
  // Shows in the ★ Featured row at the top of /work (first featured
  // project gets the big lead card, the next two get the side cards).
  featured?: boolean;
  // true = left out of the site entirely (/work, featured cards, the
  // project switcher, and its own /work/<slug> page). The entry stays
  // here so it's ready to flip back on.
  hidden?: boolean;
  title: Localized;
  // Short type label shown on /work's grid cards, e.g. "AWS Tooling".
  kindLabel: Localized;
  years: string;
  // Drives sort order on /work (newest first) — `years` is just display
  // text ("2024 — now") and isn't reliably parseable, so this is the
  // actual sortable value. Use the project's start year.
  startYear: number;
  // Repo/code link — not every project has one.
  url?: string;
  // Separate live-demo link — also optional; most projects will only
  // have one of `url`/`demoUrl` or neither, and that's fine.
  demoUrl?: string;
  heroImage?: string;
  /** Light-mode art for the same cover — see ThemeCoverImage. Falls
   *  back to `heroImage` everywhere if a project doesn't have one. */
  heroImageLight?: string;
  /** Stack/theme chips on /work, and in the band when there's no `stack`. */
  tags: string[];

  // One sentence under the title (and the one-liner used on /work's
  // cards and the prev/next pager).
  pitch?: Localized;

  // ---- the band under the hero ----
  /** My part in it. The band shows `team.myPart` instead when it's set. */
  role?: Localized;
  /** `length` ("8 weeks") replaces `label` ("Nov – Dec 2026") when set. */
  timeline?: { label: Copy; length?: Copy; milestones?: Milestone[] };
  /** `live` gives the pill its glowing dot: still moving, not finished. */
  status?: { text: Copy; live?: boolean };
  /** `label` is the plain version ("solo", "3 people"); `size` and
   *  `members` turn it into "Team of 3" with avatars. */
  team?: { label: Copy; size?: number; members?: TeamMember[]; myPart?: Copy };
  /** The tags again, grouped by kind so each gets its colour. */
  stack?: StackItem[];

  // ---- the three cards under the band ----
  /** Question → what I built → answer. */
  story?: { question: Copy; context?: Copy; built: Copy; answer: Copy; answerLabel?: Copy };
  /** The older version of the same cards, used when there's no `story`. */
  tldr?: { problem: Localized; built: Localized; result: Localized };

  // ---- the slides ----
  sections?: ProjectSection[];
  /** The last slide: text, then big numbers. */
  outcome?: { title: Copy; body: Copy; stats?: { value: string; label: Copy }[] };
};

const ALL_PROJECTS: Project[] = [
  {
    slug: "2.5d-navmesh",
    category: "academic",
    featured: true,
    title: { en: "2.5D Navigation Meshes", es: "Mallas de Navegación 2.5D" },
    kindLabel: { en: "Game AI Research", es: "Investigación en IA de Videojuegos" },
    // url: "https://github.com/dgkim16/ResearchProject-AI-in-Games", // uncomment if the repo is public
    years: "2026",
    startYear: 2026,
    demoUrl: "/demos/navmesh/index.html",
    heroImage: "/work/navmesh-2-5d-window.webp",
    heroImageLight: "/work/navmesh-2-5d-window-light.webp",
    tags: ["Game AI", "NavMesh", "A* Pathfinding", "Delaunay Triangulation", "Perlin Noise", "C++"],
    pitch: {
      en: "Research Paper on Pathfinding for 2.5D Navigation Meshes on HeightMaps.",
      es: "paper de investigación sobre búsqueda de rutas para mallas de navegación 2.5D en mapas de altura.",
    },
    story: {
      question: {
        en: "Could flat-grid navmeshes handle hills without going full 3D?",
        es: "¿Podían las navmeshes de una cuadrícula plana manejar colinas sin pasar a 3D completo?",
      },
      context: {
        en: "Navigation meshes let game agents path across a few big regions instead of thousands of grid cells, but ours were built from a flat 2D grid.",
        es: "Las mallas de navegación permiten que los agentes de un juego busquen rutas entre unas cuantas regiones grandes en lugar de miles de celdas, pero las nuestras se construían a partir de una cuadrícula 2D plana.",
      },
      built: {
        en: "Three mesh builders, two A* graphs, a funnel that pulls paths tight, and a Perlin height map that only changes what a move costs. I built the triangulation and the funnel.",
        es: "Tres constructores de mallas, dos grafos para A*, un embudo que tensa las rutas y un mapa de alturas con ruido Perlin que solo cambia el costo de moverse. Yo construí la triangulación y el embudo.",
      },
      answer: {
        en: "Height works on all three meshes without touching the meshes or graphs. We presented it in December 2026, we're waiting on our scores, and we're writing it up as a research paper.",
        es: "La altura funciona en las tres mallas sin tocar las mallas ni los grafos. Lo presentamos en diciembre de 2026, estamos esperando la calificación y lo estamos escribiendo como artículo de investigación.",
      },
      answerLabel: { en: "The answer: yes", es: "La respuesta: sí" },
    },
    role: { en: "triangulation + funnel smoothing", es: "triangulación + suavizado por embudo" },
    timeline: {
      label: { en: "Nov – Dec 2026", es: "nov – dic 2026" },
      // TODO: add the real length to show it instead of "Nov – Dec 2026",
      // e.g. length: { en: "8 weeks", es: "8 semanas" },
      milestones: [
        // TODO: exact day (only the month is known from the text above).
        { label: { en: "Kickoff", es: "Inicio" }, date: { en: "Nov 2026", es: "nov 2026" }, state: "done" },
        // TODO: real date
        { label: { en: "Mesh builders", es: "Constructores de mallas" }, state: "done" },
        // TODO: real date
        { label: { en: "Funnel + height map", es: "Embudo + mapa de alturas" }, state: "done" },
        // TODO: exact day
        { label: { en: "Presented", es: "Presentado" }, date: { en: "Dec 2026", es: "dic 2026" }, state: "now" },
        // TODO: target date for the paper
        { label: { en: "Paper", es: "Artículo" }, date: { en: "in progress", es: "en progreso" }, state: "todo" },
      ],
    },
    status: { text: { en: "presented, paper in progress", es: "presentado, artículo en progreso" }, live: true },
    team: {
      label: { en: "3 people", es: "3 personas" },
      size: 3,
      myPart: { en: "Triangulation + funnel smoothing", es: "Triangulación + suavizado por embudo" },
      members: [
        {
          name: "Arvind Nambakam",
          url: "https://www.linkedin.com/in/anambakam/",
          initial: "A",
          role: {
            en: "rectangle builder · led the slides and video",
            es: "constructor de rectángulos · lideró las diapositivas y el video",
          },
        },
        {
          name: "Donghwan Kim",
          url: "https://www.linkedin.com/in/donghwan-kim-a11447199/",
          initial: "D",
          role: { en: "wavefront builder · Perlin height map", es: "constructor wavefront · mapa de alturas con Perlin" },
        },
        {
          name: "Marco",
          initial: "M",
          isMe: true,
          role: {
            en: "I built the **triangulation** builder (tracing the outline, bridging holes, ear clipping and Delaunay flips), the **funnel** that straightens every path, the mesh drawing in the simulator, and the funnel benchmark. I also presented the triangulation, A* and funnel sections, and ran the live demo.",
            es: "Construí el constructor de **triangulación** (trazar el contorno, unir los huecos, ear clipping y flips de Delaunay), el **embudo** que endereza cada ruta, el dibujo de las mallas en el simulador y el benchmark del embudo. También presenté las secciones de triangulación, A* y embudo, e hice la demo en vivo.",
          },
        },
      ],
    },
    stack: [
      { name: "Game AI", kind: "field" },
      { name: "NavMesh", kind: "field" },
      { name: "A* Pathfinding", kind: "algorithm" },
      { name: "Delaunay Triangulation", kind: "algorithm" },
      { name: "Perlin Noise", kind: "technique" },
      { name: "C++", kind: "language" },
    ],
    sections: [
      {
        id: "needs",
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "Paths Over Hills, Not Just Floors", es: "Rutas sobre Colinas, No Solo sobre el Piso" },
        body: {
          en: "This was the final research project for the **AI for Games** course in my Master's at DigiPen, taught by Steve Rabin. It grew out of the A* pathfinding project from the same course.\nOn a grid, A* has to search cell by cell. A **navigation mesh** (navmesh) cuts the walkable floor into a few big convex regions instead, so an agent can walk straight across any of them and A* only searches the doorways between them. It's how games like StarCraft II move their units.\nThe catch: our maps are 2D grids, so our navmeshes treated the world as perfectly flat. We wanted to know if a navmesh could path over hills without rebuilding everything in 3D.",
          es: "Este fue el proyecto final de investigación del curso de **IA para Videojuegos** en mi maestría en DigiPen, impartido por Steve Rabin. Nació del proyecto de búsqueda de rutas con A* del mismo curso.\nEn una cuadrícula, A* tiene que buscar celda por celda. Una **malla de navegación** (navmesh) divide el piso caminable en unas cuantas regiones convexas grandes, así que un agente puede cruzar cualquiera en línea recta y A* solo busca entre las puertas que las conectan. Así es como juegos como StarCraft II mueven a sus unidades.\nEl detalle: nuestros mapas son cuadrículas 2D, así que nuestras navmeshes trataban el mundo como si fuera completamente plano. Queríamos saber si una navmesh podía encontrar rutas sobre colinas sin reconstruir todo en 3D.",
        },
        aside: [
          {
            type: "compare",
            title: { en: "Grid vs navmesh", es: "Cuadrícula vs. navmesh" },
            items: [
              {
                name: { en: "Grid", es: "Cuadrícula" },
                text: { en: "A* searches cell by cell", es: "A* busca celda por celda" },
              },
              {
                name: { en: "Navmesh", es: "Navmesh" },
                text: {
                  en: "a few big convex regions; A* only searches the doorways",
                  es: "unas cuantas regiones convexas grandes; A* solo busca entre las puertas",
                },
              },
              {
                name: { en: "Our maps", es: "Nuestros mapas" },
                text: { en: "2D grids, so the world was flat", es: "cuadrículas 2D, así que el mundo era plano" },
              },
            ],
          },
          {
            type: "goals",
            items: {
              en: [
                "Build navmeshes three different ways and compare them",
                "Smooth the paths so agents walk like people, not robots",
                "Add procedural height without breaking A*",
                "Back every claim with real benchmarks",
              ],
              es: [
                "Construir navmeshes de tres formas distintas y compararlas",
                "Suavizar las rutas para que los agentes caminen como personas, no como robots",
                "Agregar altura procedural sin romper A*",
                "Respaldar cada afirmación con benchmarks reales",
              ],
            },
          },
        ],
      },
      {
        id: "idea",
        kicker: { en: "Idea", es: "Idea" },
        title: { en: "Height Only Changes the Cost of a Move", es: "La Altura Solo Cambia el Costo de Moverse" },
        // The line that starts with "> " is the quote card.
        body: {
          en: "Our whole idea fits in one line:\n> A navmesh can path over hills when height enters only through the cost of a move.\nWe give every point of the map a height with Perlin noise, the same smooth randomness games use for terrain. The meshes, the graphs and the funnel never look at it. Only the cost of a move does: we walk along the line in quarter-cell steps and add up the real distance, climbs and drops included.\nThat's why we call it 2.5D: one height per point, no voxels.",
          es: "Toda nuestra idea cabe en una línea:\n> Una navmesh puede encontrar rutas sobre colinas si la altura solo entra a través del costo de moverse.\nLe damos una altura a cada punto del mapa con ruido Perlin, el mismo azar suave que usan los juegos para generar terreno. Las mallas, los grafos y el embudo nunca la ven. Solo el costo de moverse: recorremos la línea en pasos de un cuarto de celda y sumamos la distancia real, subidas y bajadas incluidas.\nPor eso le decimos 2.5D: una altura por punto, sin vóxeles.",
        },
        aside: [
          { type: "diagram", name: "hill-cost" },
          {
            type: "note",
            title: { en: "Why A* still finds the best path", es: "Por qué A* sigue encontrando la mejor ruta" },
            text: {
              en: "Walking over a hill is never shorter than the flat distance. So A*'s straight-line guess still never overestimates, and the first path it finds to the goal is still the cheapest one.",
              es: "Caminar sobre una colina nunca es más corto que la distancia en plano. Así que la estimación en línea recta de A* nunca sobreestima, y la primera ruta que encuentra hacia la meta sigue siendo la más barata.",
            },
          },
        ],
      },
      {
        id: "team",
        kicker: { en: "Team", es: "Equipo" },
        title: { en: "3 MSCS Students", es: "3 Estudiantes de MSCS" },
        // Who did what is in `team.members` above; the cards read it from there.
        body: {
          en: "Early on we agreed on one shared mesh format, so each of us could build a mesh our own way and everything after it (both A* graphs, the funnel and the height costs) would work on all three.",
          es: "Desde el principio acordamos un formato de malla compartido, para que cada quien construyera su malla a su manera y todo lo que venía después (los dos grafos de A*, el embudo y los costos de altura) funcionara con las tres.",
        },
        aside: { type: "people" },
      },
      {
        id: "demo",
        kicker: { en: "Demo", es: "Demo" },
        title: { en: "Try It in Your Browser", es: "Pruébalo en tu Navegador" },
        body: {
          en: "This is a JavaScript port of my C++ triangulation and funnel, with Donghwan's height map. On the course test maps it builds the same number of triangles and portals as the engine.\nUse the buttons above the map to see each step, or press **Play the build** to run them in order. You can also move the start and goal, draw walls and turn on the hills. **Walk the path** sends one agent along the portal midpoints and another along the funnel path, at the same speed.",
          es: "Este es un port a JavaScript de mi triangulación y mi embudo en C++, con el mapa de alturas de Donghwan. En los mapas de prueba del curso construye la misma cantidad de triángulos y portales que el motor.\nUsa los botones arriba del mapa para ver cada paso, o presiona **Ver la construcción** para verlos en orden. También puedes mover el inicio y la meta, dibujar muros y activar las colinas. **Recorrer la ruta** manda a un agente por los puntos medios de los portales y a otro por la ruta del embudo, a la misma velocidad.",
        },
        // Labels, step texts and map names: src/lib/data/navmesh-demo.ts
        aside: {
          type: "demo",
          name: "navmesh",
          src: "/demos/navmesh/index.html?embed=map&map=pillars",
          title: { en: "2.5D navigation mesh demo", es: "Demo de malla de navegación 2.5D" },
        },
      },
      {
        id: "process",
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Building It Step by Step", es: "Construyéndolo Paso a Paso" },
        aside: {
          type: "steps",
          items: [
            {
              tab: { en: "Triangulation", es: "Triangulación" },
              title: { en: "1. Triangulation", es: "1. Triangulación" },
              bullets: {
                en: [
                  "Trace the edge of the floor into closed loops. A wall in the middle of a room becomes a hole, joined to the outside with a zero-width cut.",
                  "Cut each loop into triangles with **ear clipping**: keep snipping off three corners whose triangle sits fully on the floor.",
                  "Ear clipping leaves long, thin slivers, so finish with **Delaunay flips**: swap the diagonal of two triangles whenever that makes them fatter. Walls never flip, so the result is a constrained Delaunay triangulation that follows every wall exactly.",
                ],
                es: [
                  "Trazar el borde del piso en contornos cerrados. Un muro en medio de un cuarto se vuelve un hueco, que se une al exterior con un corte de ancho cero.",
                  "Cortar cada contorno en triángulos con **ear clipping**: ir recortando tres esquinas cuyo triángulo queda completo sobre el piso.",
                  "El ear clipping deja triángulos largos y delgados, así que se termina con **flips de Delaunay**: cambiar la diagonal de dos triángulos cuando eso los hace más anchos. Los muros nunca se voltean, así que el resultado es una triangulación de Delaunay restringida que sigue cada muro exactamente.",
                ],
              },
              figures: [
                {
                  name: { en: "Outline", es: "Contorno" },
                  caption: {
                    en: "Every wall side becomes an edge with the floor on its right, and the edges chain into one loop of 16 corners.",
                    es: "Cada lado de un muro se vuelve una arista con el piso a su derecha, y las aristas se encadenan en un contorno de 16 esquinas.",
                  },
                  panels: [
                    {
                      src: "/work/navmesh-fig-outlines.webp",
                      size: [1800, 880],
                      crop: [66, 160, 794, 484],
                      label: { en: "one directed edge per wall side", es: "una arista dirigida por lado de muro" },
                    },
                    {
                      src: "/work/navmesh-fig-outlines.webp",
                      size: [1800, 880],
                      crop: [964, 160, 794, 484],
                      label: { en: "chained into one loop, 16 corners", es: "encadenadas en un contorno, 16 esquinas" },
                    },
                  ],
                },
                {
                  name: { en: "Bridges", es: "Puentes" },
                  caption: {
                    en: "Without one, the triangles cover the wall in the middle. The bridge joins that hole to the outer loop.",
                    es: "Sin uno, los triángulos cubren el muro de en medio. El puente une ese hueco con el contorno exterior.",
                  },
                  panels: [
                    {
                      src: "/work/navmesh-fig-bridges.webp",
                      size: [1800, 880],
                      crop: [240, 164, 536, 540],
                      label: { en: "outer loop only: 2 triangles", es: "solo el contorno exterior: 2 triángulos" },
                    },
                    {
                      src: "/work/navmesh-fig-bridges.webp",
                      size: [1800, 880],
                      crop: [1134, 164, 536, 540],
                      label: { en: "hole bridged in: 8 triangles", es: "hueco unido con un puente: 8 triángulos" },
                    },
                  ],
                },
                {
                  name: { en: "Ear clipping", es: "Ear clipping" },
                  caption: {
                    en: "The first cut, and the 14 triangles at the end. The pink ones have an angle under 15°.",
                    es: "El primer corte, y los 14 triángulos al final. Los rosas tienen un ángulo menor a 15°.",
                  },
                  panels: [
                    {
                      src: "/work/navmesh-fig-earclip.webp",
                      size: [1800, 880],
                      crop: [66, 160, 800, 490],
                      label: { en: "first ear cut at corner (12,0)", es: "primer corte en la esquina (12,0)" },
                    },
                    {
                      src: "/work/navmesh-fig-earclip.webp",
                      size: [1800, 880],
                      crop: [970, 160, 790, 490],
                      label: { en: "16 corners → 14 triangles", es: "16 esquinas → 14 triángulos" },
                    },
                  ],
                },
                {
                  name: { en: "Delaunay flips", es: "Flips de Delaunay" },
                  caption: {
                    en: "A corner inside the circle means the shared edge gets swapped. It took six flips here.",
                    es: "Si una esquina queda dentro del círculo, la arista compartida se cambia. Aquí hicieron falta seis flips.",
                  },
                  panels: [
                    {
                      src: "/work/navmesh-fig-flip.webp",
                      size: [1800, 880],
                      crop: [74, 160, 790, 490],
                      label: { en: "(8,4) is inside the circle: flip", es: "(8,4) está dentro del círculo: flip" },
                    },
                    {
                      src: "/work/navmesh-fig-flip.webp",
                      size: [1800, 880],
                      crop: [970, 160, 790, 490],
                      label: { en: "after 6 flips: no edge wants to flip", es: "después de 6 flips: ninguna arista cambia" },
                    },
                  ],
                },
              ],
            },
            {
              tab: { en: "A* graphs", es: "Grafos de A*" },
              title: { en: "2. A* on the Mesh", es: "2. A* sobre la Malla" },
              bullets: {
                en: [
                  "All three builders fill the same format: regions, plus the portals (shared edges) between them.",
                  "We searched it two ways: a static graph where every portal is a node, and a dynamic graph where every region is one.",
                ],
                es: [
                  "Los tres constructores llenan el mismo formato: regiones, más los portales (aristas compartidas) entre ellas.",
                  "Lo buscamos de dos formas: un grafo estático donde cada portal es un nodo, y un grafo dinámico donde cada región es uno.",
                ],
              },
              figures: [
                {
                  panels: [
                    {
                      src: "/work/navmesh-slide-04.webp",
                      size: [1600, 820],
                      crop: [56, 136, 976, 630],
                      label: { en: "static graph", es: "grafo estático" },
                      caption: {
                        en: "Every portal is a node, placed at its midpoint and built once per mesh.",
                        es: "Cada portal es un nodo, colocado en su punto medio y construido una vez por malla.",
                      },
                    },
                    {
                      src: "/work/navmesh-slide-05.webp",
                      size: [1600, 820],
                      crop: [56, 136, 976, 630],
                      label: { en: "dynamic graph", es: "grafo dinámico" },
                      caption: {
                        en: "Every region is a node, placed at the portal the search used to enter it.",
                        es: "Cada región es un nodo, colocado en el portal por el que entró la búsqueda.",
                      },
                    },
                  ],
                },
              ],
            },
            {
              tab: { en: "Funnel", es: "Embudo" },
              title: { en: "3. Funnel Smoothing", es: "3. Suavizado por Embudo" },
              bullets: {
                en: [
                  "A* paths go through the middle of every portal, which looks robotic. I implemented Mikko Mononen's simple stupid funnel algorithm, the same string pulling Recast/Detour uses, so the path only bends at real wall corners.",
                  "It only looks at the corridor A* already chose, so it costs a couple of microseconds instead of a second search.",
                ],
                es: [
                  "Las rutas de A* pasan por el centro de cada portal, lo que se ve robótico. Implementé el simple stupid funnel algorithm de Mikko Mononen, el mismo \"string pulling\" que usa Recast/Detour, para que la ruta solo dé vuelta en esquinas reales de los muros.",
                  "Solo revisa el corredor que A* ya eligió, así que cuesta un par de microsegundos en lugar de una segunda búsqueda.",
                ],
              },
              figures: [
                {
                  caption: {
                    en: "The funnel starts at S and narrows at every portal. When the goal falls outside it, the path bends at corner C.",
                    es: "El embudo empieza en S y se va cerrando en cada portal. Cuando la meta queda fuera de él, la ruta da vuelta en la esquina C.",
                  },
                  panels: [
                    {
                      src: "/work/navmesh-fig-funnel.webp",
                      size: [1800, 680],
                      crop: [84, 110, 390, 402],
                      label: { en: "A* path through portal midpoints", es: "ruta de A* por los puntos medios" },
                    },
                    {
                      src: "/work/navmesh-fig-funnel.webp",
                      size: [1800, 680],
                      crop: [690, 110, 390, 402],
                      label: { en: "gate 2 narrows the funnel", es: "el portal 2 cierra el embudo" },
                    },
                    {
                      src: "/work/navmesh-fig-funnel.webp",
                      size: [1800, 680],
                      crop: [1298, 110, 390, 402],
                      label: { en: "G is past the right edge: bend at C", es: "G queda fuera del borde derecho: vuelta en C" },
                    },
                  ],
                },
              ],
            },
            {
              tab: { en: "Height & benchmarks", es: "Altura y benchmarks" },
              title: { en: "4. Height Map & Benchmarks", es: "4. Mapa de Alturas y Benchmarks" },
              bullets: {
                en: [
                  "Donghwan's Perlin height map plugged into the move cost, and I checked that the funnel still worked on top of it.",
                  "Every number in our reports comes from a saved benchmark run and an analysis script, so the results in the paper can be reproduced.",
                ],
                es: [
                  "El mapa de alturas con Perlin de Donghwan se conectó al costo de moverse, y yo verifiqué que el embudo siguiera funcionando encima.",
                  "Cada número en nuestros reportes sale de una corrida de benchmark guardada y un script de análisis, para que los resultados del artículo se puedan reproducir.",
                ],
              },
              fixes: [
                {
                  problem: {
                    en: "The four corners of any grid square sit on the same circle, so a plain Delaunay test would flip those two triangles back and forth forever.",
                    es: "Las cuatro esquinas de cualquier cuadro de la cuadrícula están sobre el mismo círculo, así que una prueba de Delaunay simple voltearía esos dos triángulos de ida y vuelta para siempre.",
                  },
                  fix: {
                    en: "Only flip when a corner is clearly inside the circle, past a tiny tolerance.",
                    es: "Solo voltear cuando una esquina está claramente dentro del círculo, más allá de una tolerancia pequeña.",
                  },
                },
                {
                  problem: {
                    en: "With height costs on, A* sometimes touched a portal and turned back into the same region. The funnel counted that as a crossing, so some benchmark paths came out unmeasured.",
                    es: "Con los costos de altura activados, A* a veces tocaba un portal y regresaba a la misma región. El embudo lo contaba como un cruce, así que algunas rutas del benchmark quedaban sin medir.",
                  },
                  fix: {
                    en: "Taught the funnel to tell crossed portals from touched ones, then checked it with a stand-alone test that proves every funnel path is the shortest one through its corridor, even with randomly jittered points. Zero failures.",
                    es: "Le enseñé al embudo a distinguir los portales cruzados de los solo tocados, y lo verifiqué con una prueba aparte que comprueba que cada ruta del embudo es la más corta dentro de su corredor, incluso con puntos movidos al azar. Cero fallas.",
                  },
                },
                {
                  problem: {
                    en: "In the simulator, agents on funneled paths looked like they were cutting through walls.",
                    es: "En el simulador, los agentes con rutas suavizadas parecían atravesar los muros.",
                  },
                  fix: {
                    en: "The paths were fine. The agent counted a waypoint as reached from about two cells away on big maps, so it turned early. Tightening the arrival check fixed it.",
                    es: "Las rutas estaban bien. El agente daba por alcanzado un punto desde unas dos celdas de distancia en los mapas grandes, así que giraba antes de tiempo. Ajustar la revisión de llegada lo arregló.",
                  },
                },
              ],
            },
          ],
          shipped: {
            en: ["Mesh builders", "Shared mesh format", "A* graphs", "Funnel", "Height map", "Benchmarks", "Presentation", "Paper"],
            es: ["Constructores de mallas", "Formato compartido", "Grafos de A*", "Embudo", "Mapa de alturas", "Benchmarks", "Presentación", "Artículo"],
          },
        },
      },
      {
        id: "presentation",
        kicker: { en: "Presentation", es: "Presentación" },
        title: { en: "Slides from Our Presentation", es: "Diapositivas de Nuestra Presentación" },
        body: {
          en: "These are ten of the slides we presented in class, from building the mesh to pathing over hills. Arvind, Donghwan and I made the deck together, and the paper covers the same steps in more detail.",
          es: "Estas son diez de las diapositivas que presentamos en clase, desde construir la malla hasta encontrar rutas sobre colinas. Arvind, Donghwan y yo hicimos la presentación juntos, y el artículo cubre los mismos pasos con más detalle.",
        },
        aside: {
          type: "slides",
          title: { en: "Presentation slides", es: "Diapositivas de la presentación" },
          aspect: "1600 / 820",
          items: [
            {
              src: "/work/navmesh-slide-01.webp",
              caption: {
                en: "Rectangles: grow a box from each free cell, row by row, until a wall or another box stops it.",
                es: "Rectángulos: hacer crecer una caja desde cada celda libre, fila por fila, hasta que un muro u otra caja la detiene.",
              },
            },
            {
              src: "/work/navmesh-slide-02.webp",
              caption: {
                en: "Wavefront: seeds beside the walls grow outward into regions until none of them fit.",
                es: "Wavefront: semillas junto a los muros crecen hacia afuera y forman regiones hasta que ya no cabe ninguna.",
              },
            },
            {
              src: "/work/navmesh-slide-03.webp",
              caption: {
                en: "Triangulation: the edges follow the walls, and every shared edge becomes a portal.",
                es: "Triangulación: las aristas siguen los muros, y cada arista compartida se vuelve un portal.",
              },
            },
            {
              src: "/work/navmesh-slide-04.webp",
              caption: {
                en: "Static graph: every portal is a node, placed at its midpoint and built once per mesh.",
                es: "Grafo estático: cada portal es un nodo, colocado en su punto medio y construido una vez por malla.",
              },
            },
            {
              src: "/work/navmesh-slide-05.webp",
              caption: {
                en: "Dynamic graph: every region is a node, placed at the portal the search used to enter it.",
                es: "Grafo dinámico: cada región es un nodo, colocado en el portal por el que entró la búsqueda.",
              },
            },
            {
              src: "/work/navmesh-slide-06.webp",
              caption: {
                en: "A* runs on either graph and returns the portals it crossed.",
                es: "A* corre sobre cualquiera de los dos grafos y devuelve los portales que cruzó.",
              },
            },
            {
              src: "/work/navmesh-slide-07.webp",
              caption: {
                en: "The funnel takes those portals and pulls the path tight around the corners.",
                es: "El embudo toma esos portales y tensa la ruta alrededor de las esquinas.",
              },
            },
            {
              src: "/work/navmesh-slide-08.webp",
              caption: {
                en: "Perlin noise gives every point of the map a height.",
                es: "El ruido Perlin le da una altura a cada punto del mapa.",
              },
            },
            {
              src: "/work/navmesh-slide-09.webp",
              caption: {
                en: "The cost of a move is the distance walked over the hills, sampled every quarter cell.",
                es: "El costo de moverse es la distancia caminada sobre las colinas, medida cada cuarto de celda.",
              },
            },
            {
              src: "/work/navmesh-slide-10.webp",
              caption: {
                en: "With height costs on, A* picks a route that is 2.5% longer on the map and 5.2% shorter to walk.",
                es: "Con los costos de altura activados, A* elige una ruta 2.5% más larga en el mapa y 5.2% más corta al caminarla.",
              },
            },
          ],
        },
      },
    ],
    outcome: {
      title: { en: "Presented, Now a Paper", es: "Presentado, Ahora un Artículo" },
      body: {
        en: "We presented it in December 2026 with a live demo in the engine, and we're waiting on our scores. Next up, we're writing it up as a research paper.\nThe funnel made a real difference: on our big maps, triangulation paths came out 21% shorter than going through portal midpoints, and all three meshes ended up within about 5% of the grid's path length. Across 6,000 benchmark paths, it never made one longer.",
        es: "Lo presentamos en diciembre de 2026 con una demo en vivo en el motor, y estamos esperando la calificación. Lo siguiente es escribirlo como artículo de investigación.\nEl embudo hizo una diferencia real: en nuestros mapas grandes, las rutas de la triangulación salieron 21% más cortas que pasando por el centro de los portales, y las tres mallas quedaron a menos de 5% de la longitud de ruta de la cuadrícula. En 6,000 rutas de benchmark, nunca alargó ninguna.",
      },
      stats: [
        { value: "3", label: { en: "Navmesh builders compared", es: "Constructores de navmesh comparados" } },
        { value: "6,000", label: { en: "Benchmark paths, none made longer by the funnel", es: "Rutas de benchmark, ninguna alargada por el embudo" } },
        { value: "21%", label: { en: "Shorter triangulation paths after the funnel", es: "Rutas de triangulación más cortas con el embudo" } },
        { value: "1–3 µs", label: { en: "Funnel cost per path", es: "Costo del embudo por ruta" } },
      ],
    },
  }, // 2.5D MESH

  {
    slug: "web-portfolio",
    category: "personal",
    featured: true,
    title: { en: "Web Portfolio", es: "Portafolio Web" },
    kindLabel: { en: "Web Portfolio", es: "Portafolio Web" },
    url: "https://github.com/MarcoBosglez/macdmrk",
    demoUrl: LINKS.site,
    years: "2026",
    startYear: 2026,
    heroImage: "/work/web-portfolio-window.webp",
    heroImageLight: "/work/web-portfolio-window-light.webp",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Three.js"],
    pitch: {
      en: "An interactive web-portfolio and personal hub made with Next.js",
      es: "Un portafolio web interactivo y hub personal hecho con Next.js",
    },
    role: { en: "designer, developer", es: "diseñador + desarrollador" },
    timeline: { label: { en: "2020 - now", es: "2020 - presente" } },
    team: { label: { en: "solo", es: "solo" } },
    status: { text: { en: "shipped, iterating", es: "lanzado, en iteración" }, live: true },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "Building a Personal Hub", es: "Construyendo un Hub Personal" },
        blocks: [
          {
            type: "text",
            text: {
              en: "I first built my web portfolio in 2020 as an academic project during my undergrad in Mexico City. \nFor a while I've been looking for a way to express myself as a software engineer and digital artist. While my career is in tech, visual art has always been a core part of how I think and create things.\nRedesigning it gave me a hands-on way to sharpen my frontend and UI/UX skills while giving recruiters and engineering teams a clearer sense of my background, craft, and personality beyond a standard CV.",
              es: "Construí mi portafolio web por primera vez en 2020, como proyecto académico durante mi licenciatura en la Ciudad de México. \nDesde hace tiempo he buscado una forma de expresarme tanto como ingeniero de software como artista digital. Aunque mi carrera está en tecnología, el arte visual siempre ha sido parte central de cómo pienso y creo cosas.\nRediseñarlo me dio una forma práctica de afinar mis habilidades de frontend y UI/UX, además de darle a reclutadores y equipos de ingeniería una idea más clara de mi trayectoria, oficio y personalidad más allá de un CV estándar.",
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Translate my personality into design/content",
                "Practice modern web development skills",
                "Provide meaningful content for recruiters",
                "Have fun!",
              ],
              es: [
                "Traducir mi personalidad en diseño/contenido",
                "Practicar habilidades modernas de desarrollo web",
                "Dar contenido útil para reclutadores",
                "¡Divertirme!",
              ],
            },
          },
          {
            type: "figure",
            src: "/work/web-portfolio-2020-cv.png",
            caption: {
              en: "The actual 2020 version, dug up years later: one static page, basically a résumé with a photo.",
              es: "La versión real de 2020, rescatada años después: una sola página estática, básicamente un currículum con foto.",
            },
          },
        ],
      },
      {
        kicker: { en: "Idea", es: "Idea" },
        title: { en: "Early Concepts & Inspiration", es: "Primeros Conceptos e Inspiración" },
        blocks: [
          {
            type: "text",
            text: {
              en: "It started off as a basic static HTML/CSS site whose content was a direct copy of my resume at the time. This project stayed in the back of my mind for a few years with ideas to iterate on. Between 2020-2024, I explored various visual references and layout ideas for a modern overhaul. \nThe biggest inspiration for picking it back up was watching a video breakdown user [@Shar](https://www.youtube.com/watch?v=_tWh4cYCTv0) on her designing her own portfolio. It went into detail about her end-to-end process of planning, building & deploying it. The explanation felt closely aligned with product and UX workflows I had seen on engineering teams (with less documentation). I especially liked her presentation-card layout, as it had a professional look while still reflecting her personality/vibe.",
              es: "Empezó como un sitio estático básico en HTML/CSS cuyo contenido era una copia directa de mi currículum de ese momento. Este proyecto se quedó en el fondo de mi mente por varios años con ideas para iterar. Entre 2020 y 2024 exploré varias referencias visuales e ideas de layout para una renovación moderna. \nLa mayor inspiración para retomarlo fue ver un video de [@Shar](https://www.youtube.com/watch?v=_tWh4cYCTv0) donde explica cómo diseñó su propio portafolio. Entraba en detalle sobre todo su proceso, de principio a fin, de planear, construir y desplegarlo. La explicación se sentía muy alineada con los flujos de producto y UX que había visto en equipos de ingeniería (con menos documentación). Me gustó especialmente su diseño de tarjeta de presentación, porque se veía profesional sin dejar de reflejar su personalidad.",
            },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "Why no scrolling?", es: "¿Por qué sin scroll?" },
            text: {
              en: "Fun fact: the fixed, single-viewport layout wasn't purely a design choice — my mouse's scroll wheel was acting up around the time I started this redesign, so a layout that didn't depend on scrolling also solved a very real, very annoying problem. It stuck as a deliberate constraint even after I got a new mouse.",
              es: "Dato curioso: el diseño de una sola pantalla fija no fue solo una decisión estética — en esa época la rueda de mi mouse estaba fallando, así que un diseño que no dependiera de hacer scroll también resolvió un problema muy real (y muy molesto). Se quedó como una restricción deliberada incluso después de comprar un mouse nuevo.",
            },
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Execution & Timeline", es: "Ejecución y Cronología" },
        blocks: [
          {
            type: "text",
            text: {
              en: "I picked the project back up after wrapping up my role at Capgemini (May 2026) when I had time available. This time, I treated documentation and mock-ups to track the journey of the visual direction.",
              es: "Retomé el proyecto después de terminar mi rol en Capgemini (mayo de 2026), cuando tuve tiempo disponible. Esta vez traté la documentación y los mock-ups como una forma de dar seguimiento al rumbo de la dirección visual.",
            }
          },
           {
            type: "text",
            text: {
              en: "**1. Mood Board & Feature Scope**\n - Started by building a mood board of visual references to define a concrete look. Also built a list of ideas that the portfolio must include (5 sections, theme/color modes, draggable windows, custom sound effects, bilingual copy, a glass-card look, etc).",
              es: "**1. Mood Board y Alcance de Funciones**\n - Empecé armando un mood board de referencias visuales para definir un look concreto. También hice una lista de ideas que el portafolio debía incluir (5 secciones, modos de tema/color, ventanas arrastrables, efectos de sonido personalizados, contenido bilingüe, un look de tarjeta de cristal, etc).",
            }
          },
                    {
            type: "figure",
            src: "/work/pic5.png",
            caption: {
              en: "The mood board: color swatches, a feature checklist, and early visual references I pulled together before designing anything.",
              es: "El mood board: paletas de color, una lista de funciones, y referencias visuales que junté antes de diseñar nada.",
            },
          },
          {
            type: "figure",
            src: "/work/pic1.png",
            caption: {
              en: "Testing the hub mockup against 15 different color palettes before settling on the dark terminal-green look.",
              es: "Probando el mockup del hub con 15 paletas de color distintas antes de quedarme con el look oscuro estilo terminal verde.",
            },
          },
                    {
            type: "figure",
            src: "/work/pic2.png",
            caption: {
              en: "The very first implementation: the hub laid out as a grid of cards, before it grew into what's live today.",
              es: "La primera implementación: el hub organizado en una cuadrícula de tarjetas, antes de convertirse en lo que está en línea hoy.",
            },
          },
          {
            type: "text",
            text: {
              en: "**2. Wireframes, Mock-ups & Task Tracking**\n - Because the visual identity leaned heavily into my background as a hobbyist digital artist, I managed the core aesthetic myself. I went for a modern, terminal-like, glass panel look with dark-green colors. I used Claude Design to brainstorm component/button variations, spacing, and sizing. \n - Once I picked the correct palette and layout, I listed the tasks on a JIRA board (ToDo, InProgress, Done) to keep scope moving.",
              es: "**2. Wireframes, Mock-ups y Seguimiento de Tareas**\n - Como la identidad visual se apoyaba mucho en mi trayectoria como artista digital aficionado, yo mismo manejé la estética central. Opté por un look moderno, tipo terminal, con paneles de cristal y tonos verde oscuro. Usé Claude Design para explorar variaciones de componentes/botones, espaciado y tamaños. \n - Una vez que elegí la paleta y el layout correctos, anoté las tareas en un tablero de JIRA (Por Hacer, En Progreso, Hecho) para mantener el alcance avanzando.",
            }
          },
          {
            type: "figure",
            src: "/work/pic4.png",
            caption: {
              en: "Keeping scope honest with a Kanban board: known issues, a backlog of \"what do I want from the site\" ideas, and a To Do / Doing / Done split.",
              es: "Manteniendo el alcance bajo control con un tablero Kanban: problemas conocidos, un backlog de ideas de \"qué quiero del sitio\", y una división de Por Hacer / En Progreso / Hecho.",
            },
          },
                    {
            type: "figure",
            src: "/work/pic3.png",
            caption: {
              en: "Figma explorations for every section — home, hub layouts, the QR presentation card, the eyes easter egg, about, and contact — before any of it was final.",
              es: "Exploraciones en Figma de cada sección — home, layouts del hub, la tarjeta de presentación QR, el easter egg de los ojos, about y contacto — antes de que nada fuera definitivo.",
            },
          },
          {
            type: "text",
            text: {
              en: "**3. Programming & Implementation**\n - I chose **React** and **Next.js** for the tech stack.\n - I already had prior experience with React which made getting started feel smooth. It also gave me a great excuse to practice modern React patterns & App Router logic.\n - Mid-building UI tweaks and new design ideas made iteration demanding at times, so I used Claude Code to handle repetitive tasks and track sizing bugs that appeared during development. \n - As an artist I'm very aware of the reputation around Generative AI in art, and as a programmer I know the bad practices that come with vibe coding. \nSo, every piece of artwork and visual design was crafted by me and AI coding assistance was used as a learning tool. If I use AI, I must use it with a brain and not be lazy.",
              es: "**3. Programación e Implementación**\n - Elegí **React** y **Next.js** como stack tecnológico.\n - Ya tenía experiencia previa con React, lo que hizo que arrancar se sintiera fluido. También fue una buena excusa para practicar patrones modernos de React y la lógica del App Router.\n - A mitad de la construcción, los ajustes de UI y las nuevas ideas de diseño hicieron que iterar fuera demandante a veces, así que usé Claude Code para manejar tareas repetitivas y rastrear errores de tamaño que aparecían durante el desarrollo. \n - Como artista, soy muy consciente de la reputación alrededor de la IA generativa en el arte, y como programador conozco las malas prácticas que vienen con el \"vibe coding\". \nPor eso, cada pieza de arte y diseño visual fue hecha por mí, y la asistencia de IA para programar se usó como herramienta de aprendizaje. Si uso IA, tengo que usarla con cabeza y no ser flojo.",
            }
          },
           {
            type: "text",
            text: {
              en: "**4. CI/CD & Deployment**\n - Deployed on **Vercel** connected directly into my GitHub repository, as it allows me automatic preview/production deployments. It is easy runtime monitoring and fast hosting.",
              es: "**4. CI/CD y Despliegue**\n - Desplegado en **Vercel**, conectado directamente a mi repositorio de GitHub, lo que me permite despliegues automáticos de preview/producción. Ofrece monitoreo sencillo en tiempo de ejecución y hosting rápido.",
            }
          },
        ],
      },
      {
        kicker: { en: "AI Assistant", es: "Asistente de IA" },
        title: { en: "Adding Pingu, the AI Assistant", es: "Agregando a Pingu, el Asistente de IA" },
        blocks: [
          {
            type: "text",
            text: {
              en: `The home page has a chat with Pingu, an AI assistant that answers questions about me. The first version only had nine scripted answers, but people thought it was AI, so I decided to make it a real one.\nI had worked with chatbots before. During [my internship at NDS Cognitive Labs](${LINKS.site}/work/nds-cognitive-labs-journal-publication) I helped build a platform for managing the intents and entities of an IBM Watson chatbot: what the user wants to do, and the things they mention.\nAfter that, at **Capgemini**, I was on the team that integrated Blue, **BBVA's** AI assistant, into the bank's production systems. I built REST APIs and backend services that connected the LLMs with the frontend and the databases.\nFor Pingu I went back to the same idea of intents and entities, on a much smaller scale.`,
              es: `La página principal tiene un chat con Pingu, un asistente de IA que responde preguntas sobre mí. La primera versión solo tenía nueve respuestas escritas de antemano, pero la gente pensaba que era IA, así que decidí convertirlo en uno de verdad.\nYa había trabajado con chatbots. Durante [mi pasantía en NDS Cognitive Labs](${LINKS.site}/work/nds-cognitive-labs-journal-publication) ayudé a construir una plataforma para gestionar los intents y entities de un chatbot de IBM Watson: lo que el usuario quiere hacer y las cosas que menciona.\nDespués, en **Capgemini**, formé parte del equipo que integró a Blue, el asistente de IA de **BBVA**, a los sistemas de producción del banco. Construí APIs REST y servicios backend que conectaban los LLMs con el frontend y las bases de datos.\nPara Pingu retomé la misma idea de intents y entities, a una escala mucho más pequeña.`,
            },
          },
          {
            type: "figure",
            src: "/work/pingu-chat.png",
            size: "medium",
            caption: {
              en: "Pingu answering a question about one of my projects, with a link to its page.",
              es: "Pingu respondiendo una pregunta sobre uno de mis proyectos, con un enlace a su página.",
            },
          },
          {
            type: "text",
            text: {
              en: "**How it works**\n - An AI model (Gemini, on its free plan) reads each typed question, picks one of 15 intents and writes a short answer from a list of facts about me.\n - Off-topic questions and attempts to change its instructions get a fixed reply.\n - If the model is busy or the free limit runs out, Pingu says so and the suggested questions still work.\n - I can switch to another model by changing one setting.",
              es: "**Cómo funciona**\n - Un modelo de IA (Gemini, en su plan gratuito) lee cada pregunta, elige uno de 15 intents y escribe una respuesta corta a partir de una lista de datos sobre mí.\n - Las preguntas fuera de tema y los intentos de cambiar sus instrucciones reciben una respuesta fija.\n - Si el modelo está saturado o se acaba el límite gratuito, Pingu lo avisa y las preguntas sugeridas siguen funcionando.\n - Puedo cambiar a otro modelo modificando un solo ajuste.",
            },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "How I used AI to build it", es: "Cómo usé IA para construirlo" },
            text: {
              en: "Claude Code wrote most of Pingu's code. I decided how it should work and what it's allowed to answer, then tested it with a list of questions and had the wrong answers fixed. I'm also learning from it as I go, so I don't leave my critical thinking out of the process.",
              es: "Claude Code escribió la mayor parte del código de Pingu. Yo decidí cómo debía funcionar y qué puede responder, y luego lo probé con una lista de preguntas para que se corrigieran las respuestas equivocadas. También voy aprendiendo en el proceso, para no dejar de lado mi pensamiento crítico.",
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: {
          en: "A multifunctional personal hub!",
          es: "¡Un hub personal multifuncional!",
        },
        blocks: [
          {
            type: "text",
            text: {
              en: "I will continue adding more content and fun ideas as I keep iterating on it!",
              es: "¡Voy a seguir agregando más contenido e ideas divertidas conforme lo siga iterando!",
            },
          },
          {
            type: "stats",
            items: [
              { value: "2", label: { en: "Languages (EN / ES)", es: "Idiomas (EN / ES)" } },
              { value: "Solo", label: { en: "Project, with my own designs and artwork. AI helped with the code.", es: "Proyecto, con mis propios diseños y arte. La IA ayudó con el código." } },
            ],
          },
        ],
      },
    ],
  }, // WEB PORTFOLIO

  {
    slug: "how-predictable-is-mma",
    category: "academic", // swap for whatever your school/coursework category is called
    featured: false,
    title: { en: "How Predictable Is MMA?", es: "¿Qué tan predecible es el MMA?" },
    kindLabel: { en: "Data Science", es: "Ciencia de Datos" },
    url: "https://github.com/MarcoBosglez/mma-predictions",
    years: "2026",
    startYear: 2026,
    heroImage: "/work/mma-prediction-window.webp",
    heroImageLight: "/work/mma-prediction-window-light.webp",
    tags: ["Python", "pandas", "scikit-learn", "matplotlib", "Jupyter", "Markov Chains"],
    pitch: {
      en: "Comparing machine learning models to betting odds in UFC fight prediction",
      es: "Comparando modelos de machine learning contra las apuestas para predecir peleas de UFC",
    },
    tldr: {
      problem: {
        en: "Can pre-fight stats predict who wins a UFC fight, and can they beat the betting market?",
        es: "¿Pueden las estadísticas antes de una pelea predecir quién gana en UFC, y pueden ganarle al mercado de apuestas?",
      },
      built: {
        en: "Logistic regression, a decision tree and a Markov chain fight simulator, tested on 1,412 fights from 2023 to 2026.",
        es: "Regresión logística, un árbol de decisión y un simulador de peleas con cadenas de Markov, probados en 1,412 peleas de 2023 a 2026.",
      },
      result: {
        en: "Stats alone reached 65%. The betting favorite won 69%. Stats plus odds reached 71%.",
        es: "Las estadísticas solas llegaron a 65%. El favorito de las apuestas ganó 69%. Estadísticas más momios llegaron a 71%.",
      },
    },
    role: { en: "data analysis, modeling, presenter", es: "análisis de datos, modelado, presentador" },
    timeline: { label: { en: "Fall 2026", es: "Otoño 2026" } },
    team: { label: { en: "solo", es: "solo" } },
    status: { text: { en: "completed + presented", es: "terminado + presentado" } },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "Is MMA as random as it feels?", es: "¿El MMA es tan aleatorio como parece?" },
        blocks: [
          {
            type: "text",
            text: {
              en: "This was my graduate mini-project for CS-545 Data Science at DigiPen. I train Muay Thai and MMA, and as a fan I've seen plenty of \"sure thing\" favorites get knocked out. I wanted to put a number on it: how predictable is a UFC fight, really?\nThe assignment was to implement an idea from a published paper, build a demo and present it to the class.",
              es: "Este fue mi mini proyecto de posgrado para CS-545 Data Science en DigiPen. Entreno Muay Thai y MMA, y como fan he visto a muchos favoritos \"seguros\" caer por nocaut. Quería ponerle un número: ¿qué tan predecible es realmente una pelea de UFC?\nLa tarea era implementar una idea de un artículo publicado, hacer una demo y presentarla a la clase.",
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Implement an idea from a published forecasting paper",
                "Compare simple models against the betting market",
                "Test everything on fights the models had never seen",
                "Explain it clearly in a 20–25 minute talk",
              ],
              es: [
                "Implementar una idea de un artículo de pronósticos publicado",
                "Comparar modelos sencillos contra el mercado de apuestas",
                "Probar todo con peleas que los modelos nunca habían visto",
                "Explicarlo claramente en una presentación de 20–25 minutos",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Idea", es: "Idea" },
        title: { en: "Fight Simulation for Prediction Outcome", es: "Simular la pelea para predecir el resultado" },
        blocks: [
          {
            type: "text",
            text: {
              en: "The project builds on [Holmes, McHale & Żychaluk (2023)](https://doi.org/10.1016/j.ijforecast.2022.01.007), \"A Markov chain model for forecasting results of mixed martial arts contests\" (International Journal of Forecasting). Instead of only guessing who wins, they model the fight as a Markov chain that moves between positions second by second until someone gets a knockout, a submission or the fight goes to a decision. On 327 fights from 2018 their model got 61.8%, about the same as the bookmakers' 61.2%.",
              es: "El proyecto parte de [Holmes, McHale y Żychaluk (2023)](https://doi.org/10.1016/j.ijforecast.2022.01.007), \"A Markov chain model for forecasting results of mixed martial arts contests\" (International Journal of Forecasting). En lugar de solo adivinar quién gana, modelan la pelea como una cadena de Markov que se mueve entre posiciones segundo a segundo hasta que hay un nocaut, una sumisión o se va a decisión. En 327 peleas de 2018 su modelo acertó 61.8%, casi lo mismo que las casas de apuestas con 61.2%.",
            },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "The benchmark", es: "La referencia" },
            text: {
              en: "Betting odds are the number to beat. They already include things a dataset can't see, like injuries, training camps and late news. In my data the betting favorite wins about two out of three fights.",
              es: "Los momios son el número a vencer. Ya incluyen cosas que un dataset no ve, como lesiones, campamentos de entrenamiento y noticias de último momento. En mis datos el favorito gana alrededor de dos de cada tres peleas.",
            },
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Data, models & one real fight", es: "Datos, modelos y una pelea real" },
        blocks: [
          {
            type: "text",
            text: {
              en: "**1. Data**\n - I used the Ultimate UFC Dataset from Kaggle (7,177 fights, 2010–2026) and loaded it with kagglehub and pandas.\n - After removing fighters making their UFC debut and fights without odds, 5,875 fights were left.\n - I split by time, not randomly: models learn from 2010–2022 (4,463 fights) and are tested on 2023–2026 (1,412 fights), so they never see the future.",
              es: "**1. Datos**\n - Usé el Ultimate UFC Dataset de Kaggle (7,177 peleas, 2010–2026) y lo cargué con kagglehub y pandas.\n - Después de quitar a peleadores en su debut en UFC y peleas sin momios, quedaron 5,875 peleas.\n - Separé por tiempo, no al azar: los modelos aprenden de 2010–2022 (4,463 peleas) y se prueban en 2023–2026 (1,412 peleas), así nunca ven el futuro.",
            },
          },
          {
            type: "text",
            text: {
              en: "**2. Models**\n - **Logistic regression** and a **decision tree** with scikit-learn, trained on the differences between the two fighters (age, reach, record, strikes, takedowns). Both found that age matters most: about 5 years younger means roughly 1.4× the odds of winning.\n - A **Markov chain simulator** I wrote by hand, based on the paper's idea. Each fight moves between standing, red on top and blue on top, minute by minute, using each fighter's knockout, submission and takedown rates. Every fight is simulated 1,000 times and the share of wins becomes the win chance.",
              es: "**2. Modelos**\n - **Regresión logística** y un **árbol de decisión** con scikit-learn, entrenados con las diferencias entre los dos peleadores (edad, alcance, récord, golpes, derribos). Ambos encontraron que la edad es lo que más pesa: ser unos 5 años más joven da aproximadamente 1.4× las probabilidades de ganar.\n - Un **simulador con cadena de Markov** que escribí a mano, basado en la idea del artículo. Cada pelea se mueve entre de pie, rojo arriba y azul arriba, minuto a minuto, usando las tasas de nocaut, sumisión y derribo de cada peleador. Cada pelea se simula 1,000 veces y la proporción de victorias es la probabilidad de ganar.",
            },
          },
          {
            type: "figure",
            src: "/work/mma-markov.png",
            caption: {
              en: "The simulator's states: the fight moves between positions until it ends in a knockout, a submission or a decision.",
              es: "Los estados del simulador: la pelea se mueve entre posiciones hasta terminar en nocaut, sumisión o decisión.",
            },
          },
          {
            type: "text",
            text: {
              en: "**3. A real test fight**\n - For the demo I ran Alexa Grasso vs. Maycee Barber (UFC Seattle, March 2026) through every model. All of them picked Barber, who was on a 7-fight win streak. The odds gave her 58%, logistic regression 69% and my simulator 87%.\n - Grasso won by knockout in the first round. My simulator had given that exact outcome 0%, because she had no UFC knockouts in her record. It turned into the best example of what the stats can't see.",
              es: "**3. Una pelea real de prueba**\n - Para la demo pasé Alexa Grasso vs. Maycee Barber (UFC Seattle, marzo 2026) por todos los modelos. Todos eligieron a Barber, que venía de 7 victorias seguidas. Los momios le daban 58%, la regresión logística 69% y mi simulador 87%.\n - Grasso ganó por nocaut en el primer round. Mi simulador le había dado 0% a ese resultado, porque no tenía nocauts en UFC. Terminó siendo el mejor ejemplo de lo que las estadísticas no pueden ver.",
            },
          },
        ],
      },
      {
        kicker: { en: "Presentation", es: "Presentación" },
        title: { en: "Presenting it to the class", es: "Presentándolo a la clase" },
        blocks: [
          {
            type: "text",
            text: {
              en: "I closed the semester with a 20–25 minute presentation, followed by questions from the professor and class. I designed the deck around a few rules: one idea per slide, titles that say why the slide matters, big numbers instead of paragraphs, and orange and blue only for highlights. I walked through the paper, the three models, the Grasso vs. Barber demo and the final results, and ended on the main takeaway.",
              es: "Cerré el semestre con una presentación de 20–25 minutos, seguida de preguntas del profesor y la clase. Diseñé las diapositivas con algunas reglas: una idea por diapositiva, títulos que dicen por qué importa la diapositiva, números grandes en lugar de párrafos, y naranja y azul solo para resaltar. Expliqué el artículo, los tres modelos, la demo de Grasso vs. Barber y los resultados finales, y terminé con la conclusión principal.",
            },
          },
          {
            type: "figure",
            src: "/work/mma-slides.png",
            caption: {
              en: "A few slides from the final deck.",
              es: "Algunas diapositivas de la presentación final.",
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: {
          en: "MMA is about 70% predictable",
          es: "El MMA es predecible alrededor de 70%",
        },
        blocks: [
          {
            type: "text",
            text: {
              en: "Stats alone beat always picking the red corner, but not the betting favorite. Adding the odds to the stats gave the best result, and most of that came from the odds themselves. Even the favorite loses about 3 fights out of 10. Next, I'd add fight history, defensive stats and fight-night weight, since fighters rehydrate differently after weigh-ins.",
              es: "Las estadísticas solas le ganan a siempre elegir la esquina roja, pero no al favorito de las apuestas. Agregar los momios a las estadísticas dio el mejor resultado, y la mayor parte vino de los momios. Incluso el favorito pierde alrededor de 3 de cada 10 peleas. Lo siguiente sería agregar historial de peleas, estadísticas defensivas y el peso real en la noche de la pelea, ya que los peleadores se rehidratan distinto después del pesaje.",
            },
          },
          {
            type: "stats",
            items: [
              { value: "65%", label: { en: "Stats alone", es: "Solo estadísticas" } },
              { value: "69%", label: { en: "Betting favorite", es: "Favorito de apuestas" } },
              { value: "71%", label: { en: "Stats + odds", es: "Estadísticas + momios" } },
            ],
          },
        ],
      },
    ],
  }, // MMA PREDICT
  {
    slug: "raven-ufc-predictions",
    category: "personal",
    title: { en: "Raven: UFC Predictions Website", es: "Raven: sitio de predicciones de UFC" },
    kindLabel: { en: "Machine Learning + Web", es: "Machine Learning + Web" },
    url: "https://github.com/MarcoBosglez/mma-predictions",
    demoUrl: "https://www.mmaraven.com",
    years: "2026",
    featured: true,
    startYear: 2026,
    heroImage: "/work/raven-window.webp",
    heroImageLight: "/work/raven-window-light.webp",
    tags: ["Python", "scikit-learn", "pandas", "Next.js", "TypeScript", "Web Scraping"],
    pitch: {
      en: "A website that predicts every upcoming UFC card with my own machine learning model and keeps score of every pick",
      es: "Un sitio que predice cada cartelera de UFC con mi propio modelo de machine learning y lleva la cuenta de cada predicción",
    },
    story: {
      question: {
        en: "Could the model from my class project pick every UFC fight before it happens, and keep up with the betting favorite?",
        es: "¿Podía el modelo de mi proyecto de clase predecir cada pelea de UFC antes de que pase, y mantenerse cerca del favorito de las apuestas?",
      },
      context: {
        en: "My CS-545 project, How Predictable Is MMA?, tested models on fights that had already happened. A real prediction has to be made before the fight, with only what is known that week.",
        es: "Mi proyecto de CS-545, ¿Qué tan predecible es el MMA?, probó modelos con peleas que ya habían pasado. Una predicción real se tiene que hacer antes de la pelea, solo con lo que se sabe esa semana.",
      },
      built: {
        en: "A Python pipeline that runs on my PC every Monday and on fight weekends, a stats-only logistic regression trained again before every card, and a Next.js site in English and Spanish that shows each pick and its result.",
        es: "Un pipeline en Python que corre en mi PC cada lunes y los fines de semana de pelea, una regresión logística que solo usa estadísticas y se vuelve a entrenar antes de cada cartelera, y un sitio en Next.js en inglés y español que muestra cada predicción y su resultado.",
      },
      answer: {
        en: "Scored the way the site works, on 1,824 fights from 2023 to December 2026, the model picked 67.9% of the winners. The betting favorite won 69.7%. The site went live at mmaraven.com in December 2026.",
        es: "Evaluado como funciona el sitio, en 1,824 peleas de 2023 a diciembre de 2026, el modelo acertó al ganador en 67.9%. El favorito de las apuestas ganó 69.7%. El sitio salió en vivo en mmaraven.com en diciembre de 2026.",
      },
      answerLabel: { en: "The answer: close", es: "La respuesta: cerca" },
    },
    role: { en: "data pipeline, modeling, design, frontend", es: "pipeline de datos, modelado, diseño, frontend" },
    timeline: {
      label: { en: "Dec 2026 – now", es: "dic 2026 – presente" },
      milestones: [
        { label: { en: "Class project", es: "Proyecto de clase" }, date: { en: "Fall 2026", es: "otoño 2026" }, state: "done" },
        { label: { en: "Pipeline + model", es: "Pipeline + modelo" }, date: { en: "Dec 8, 2026", es: "8 dic 2026" }, state: "done" },
        { label: { en: "Live at mmaraven.com", es: "En vivo en mmaraven.com" }, date: { en: "Dec 22, 2026", es: "22 dic 2026" }, state: "now" },
        { label: { en: "Picks posted to X", es: "Predicciones en X" }, date: { en: "Jan 2027", es: "ene 2027" }, state: "todo" },
      ],
    },
    status: { text: { en: "live, updated weekly", es: "en vivo, se actualiza cada semana" }, live: true },
    team: { label: { en: "solo", es: "solo" } },
    stack: [
      { name: "Machine Learning", kind: "field" },
      { name: "Web Development", kind: "field" },
      { name: "Logistic Regression", kind: "algorithm" },
      { name: "Web Scraping", kind: "technique" },
      { name: "Walk-forward Testing", kind: "technique" },
      { name: "Python", kind: "language" },
      { name: "TypeScript", kind: "language" },
    ],
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "From a Class Project to a Live Website", es: "De un proyecto de clase a un sitio en vivo" },
        blocks: [
          {
            type: "text",
            text: {
              en: `This website started as [How Predictable Is MMA?](${LINKS.site}/work/how-predictable-is-mma), my graduate mini-project for CS-545 Data Science at DigiPen. That project tested models on fights that had already happened.\nI wanted to see how a model does when it has to pick each fight before it happens, with only what is known that week, and with every result there for anyone to check. It also gave me a reason to build a whole product by myself: the data pipeline, the model, the website and its design.`,
              es: `Este sitio empezó como [¿Qué tan predecible es el MMA?](${LINKS.site}/work/how-predictable-is-mma), mi mini proyecto de posgrado para CS-545 Data Science en DigiPen. Ese proyecto probó modelos con peleas que ya habían pasado.\nQuería ver cómo le va a un modelo cuando tiene que elegir cada pelea antes de que pase, solo con lo que se sabe esa semana, y con cada resultado a la vista de cualquiera. También me dio una razón para construir un producto completo yo solo: el pipeline de datos, el modelo, el sitio y su diseño.`,
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Pick every fight on every UFC card before it happens",
                "Train the model on fight stats only, with the betting odds shown next to it for comparison",
                "Show every pick and its result, right or wrong",
                "Update the site every week without me running anything",
                "Have the whole site in English and Spanish",
              ],
              es: [
                "Predecir cada pelea de cada cartelera de UFC antes de que pase",
                "Entrenar el modelo solo con estadísticas de peleas, con los momios al lado para comparar",
                "Mostrar cada predicción y su resultado, acierto o fallo",
                "Actualizar el sitio cada semana sin que yo tenga que correr nada",
                "Tener todo el sitio en inglés y español",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "What It Does", es: "Qué hace" },
        title: { en: "What the Site Shows", es: "Qué muestra el sitio" },
        blocks: [
          {
            type: "bullets",
            style: "dot",
            items: {
              en: [
                "The next UFC card, with my model's chance for each fighter, the most likely way each fight ends and the betting odds next to it.",
                "A page for every fight and fighter: tale of the tape, record, rank and last five fights.",
                "Past cards with every pick marked right or wrong, and the model's record by year.",
                "Fantasy fights: any two active fighters, with the model's chance for each.",
                "Share images with both fighters' photos for Discord and X.",
              ],
              es: [
                "La próxima cartelera de UFC, con la probabilidad de mi modelo para cada peleador, la forma más probable en que termina cada pelea y los momios al lado.",
                "Una página para cada pelea y cada peleador: frente a frente, récord, ranking y últimas cinco peleas.",
                "Carteleras pasadas con cada predicción marcada como acierto o fallo, y el récord del modelo por año.",
                "Peleas de fantasía: cualquier par de peleadores activos, con la probabilidad del modelo para cada uno.",
                "Imágenes para compartir con las fotos de los dos peleadores, para Discord y X.",
              ],
            },
          },
          {
            type: "figure",
            src: "/work/raven-next-card.webp",
            caption: {
              en: "The next card. My model's pick is in yellow and the betting odds are in blue underneath, so the two can be compared on every fight.",
              es: "La próxima cartelera. La predicción de mi modelo va en amarillo y los momios en azul debajo, para poder compararlos en cada pelea.",
            },
          },
          {
            type: "figure",
            src: "/work/raven-fight-page.webp",
            caption: {
              en: "A fight page: the tale of the tape, the most likely outcome and my own note on the fight, kept apart from the model's numbers.",
              es: "La página de una pelea: el frente a frente, el resultado más probable y mi propia nota sobre la pelea, separada de los números del modelo.",
            },
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "How the Weekly Update Works", es: "Cómo funciona la actualización semanal" },
        blocks: [
          {
            type: "text",
            text: {
              en: "Everything runs from one script on my PC, started by Windows Task Scheduler. On Mondays at 9am it makes the picks for the next card. On fight weekends it runs again on Friday evening and Saturday morning to catch late changes to the card, and on Sunday morning for the results.",
              es: "Todo corre desde un solo script en mi PC, que arranca el Programador de tareas de Windows. Los lunes a las 9am hace las predicciones de la próxima cartelera. Los fines de semana de pelea vuelve a correr el viernes en la noche y el sábado en la mañana para tomar los cambios de último momento, y el domingo en la mañana para los resultados.",
            },
          },
          {
            type: "figure",
            src: "/work/raven-weekly-update.webp",
            caption: {
              en: "The weekly job. Only the site's data leaves my PC: GitHub stores it and Vercel rebuilds the site from it.",
              es: "El proceso semanal. Solo los datos del sitio salen de mi PC: GitHub los guarda y Vercel vuelve a construir el sitio con ellos.",
            },
          },
          {
            type: "bullets",
            title: { en: "What keeps it reliable", es: "Qué lo hace confiable" },
            items: {
              en: [
                "It only reads what is new. Fights, events and odds it has already saved are never opened again, and everything is saved by its ufcstats id, so nothing is added twice.",
                "A pick stops changing once the card's first fight starts, so every pick on the site was made before the result was known.",
                "When the betting odds arrive late, the pick doesn't wait for them. The site shows the odds once a later run finds them.",
                "It commits only the site's data folder, and it doesn't push if GitHub is ahead or I have changes of my own waiting. If nothing changed, nothing is pushed.",
              ],
              es: [
                "Solo lee lo nuevo. Las peleas, eventos y momios que ya guardó no se vuelven a abrir, y todo se guarda con su id de ufcstats, así nada se agrega dos veces.",
                "Una predicción deja de cambiar cuando empieza la primera pelea de la cartelera, así que cada predicción del sitio se hizo antes de conocer el resultado.",
                "Cuando los momios llegan tarde, la predicción no los espera. El sitio muestra los momios cuando una ejecución posterior los encuentra.",
                "Solo hace commit de la carpeta de datos del sitio, y no hace push si GitHub va adelante o tengo cambios míos pendientes. Si nada cambió, no se sube nada.",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "The Model", es: "El modelo" },
        title: { en: "How One Pick Is Made", es: "Cómo se hace una predicción" },
        blocks: [
          {
            type: "figure",
            src: "/work/raven-one-pick.webp",
            caption: {
              en: "From two fighters' records to the pick on the site. The model is the orange box; the coin flip rule is applied after it.",
              es: "De los récords de dos peleadores a la predicción del sitio. El modelo es el cuadro naranja; la regla de la moneda al aire se aplica después.",
            },
          },
          {
            type: "text",
            text: {
              en: "For each fighter, the pipeline rebuilds their stats from every UFC fight before that night, so the model only knows what anyone could have known before the fight. A logistic regression turns both fighters' stats into a chance for each, and a second model splits that chance into KO, submission and decision. The betting odds are not one of its inputs: the site shows them next to the pick for comparison.\nTwo rules sit on top of it. A fighter making their UFC debut is rated from their fights outside the UFC, from Fight Canon. When the chance is within 3 points of 50%, the betting favorite becomes the pick, because on 2023–2026 the model was right on only 47% of those fights and the favorite on 60%.\nThe stats the model uses are the part I keep private. The public repo runs on the class project's version instead.",
              es: "Para cada peleador, el pipeline reconstruye sus estadísticas con todas sus peleas de UFC antes de esa noche, así el modelo solo sabe lo que cualquiera podía saber antes de la pelea. Una regresión logística convierte las estadísticas de los dos peleadores en una probabilidad para cada uno, y un segundo modelo divide esa probabilidad en KO, sumisión y decisión. Los momios no son una de sus entradas: el sitio los muestra junto a la predicción para comparar.\nEncima hay dos reglas. Un peleador que debuta en UFC se evalúa con sus peleas fuera de UFC, de Fight Canon. Cuando la probabilidad está a menos de 3 puntos del 50%, el favorito de las apuestas se vuelve la predicción, porque de 2023 a 2026 el modelo acertó solo 47% de esas peleas y el favorito 60%.\nLas estadísticas que usa el modelo son la parte que mantengo privada. El repositorio público corre con la versión del proyecto de clase.",
            },
          },
        ],
      },
      {
        kicker: { en: "Testing", es: "Pruebas" },
        title: { en: "How Past Cards Were Scored", es: "Cómo se evaluaron las carteleras pasadas" },
        blocks: [
          {
            type: "text",
            text: {
              en: "A model scored on fights it has already seen looks better than it is. So every card from 2023 on was picked by a model trained only on the fights before that card, the same way the weekly job works. The record on the site comes from those picks.",
              es: "Un modelo evaluado con peleas que ya vio parece mejor de lo que es. Por eso cada cartelera desde 2023 se predijo con un modelo entrenado solo con las peleas anteriores a esa cartelera, igual que funciona el proceso semanal. El récord del sitio sale de esas predicciones.",
            },
          },
          {
            type: "figure",
            src: "/work/raven-past-cards.webp",
            caption: {
              en: "Walk-forward testing: each card gets a model trained on everything before it, then the card is scored.",
              es: "Prueba walk-forward: cada cartelera tiene un modelo entrenado con todo lo anterior, y después se evalúa la cartelera.",
            },
          },
        ],
      },
      {
        kicker: { en: "Challenges", es: "Retos" },
        title: { en: "Problems I Ran Into", es: "Problemas que encontré" },
        blocks: [
          {
            type: "challenges",
            items: [
              {
                problem: {
                  en: "The Kaggle dataset from the class project had \"pre-fight\" averages that, from 2019–2020 on, were often collected after the fight. Strikes also switched from per fight to per minute during 2019.",
                  es: "El dataset de Kaggle del proyecto de clase tenía promedios \"antes de la pelea\" que, desde 2019–2020, muchas veces se calcularon después de la pelea. Los golpes también cambiaron de por pelea a por minuto durante 2019.",
                },
                fix: {
                  en: "I rebuilt every fighter's stats from every earlier UFC fight since 1993. With the clean stats the class project's models scored a little lower, and its conclusion held.",
                  es: "Reconstruí las estadísticas de cada peleador con todas sus peleas anteriores en UFC desde 1993. Con las estadísticas limpias, los modelos del proyecto de clase salieron un poco más bajos, y su conclusión se mantuvo.",
                },
              },
              {
                problem: {
                  en: "Fighters making their UFC debut have no UFC stats for the model to use.",
                  es: "Los peleadores que debutan en UFC no tienen estadísticas de UFC que el modelo pueda usar.",
                },
                fix: {
                  en: "For them the pipeline uses their fights outside the UFC, from Fight Canon. Debuts are still harder: the model gets 64.5% of them right.",
                  es: "Para ellos el pipeline usa sus peleas fuera de UFC, de Fight Canon. Los debuts siguen siendo más difíciles: el modelo acierta 64.5% de ellos.",
                },
              },
              {
                problem: {
                  en: "When the model's chance is within 3 points of 50%, its pick was right only 47% of the time from 2023 to 2026.",
                  es: "Cuando la probabilidad del modelo está a menos de 3 puntos del 50%, su predicción acertó solo 47% de las veces de 2023 a 2026.",
                },
                fix: {
                  en: "On those fights the betting favorite becomes the pick, and the fight page says so. The favorite won 60% of them.",
                  es: "En esas peleas el favorito de las apuestas se vuelve la predicción, y la página de la pelea lo dice. El favorito ganó 60% de ellas.",
                },
              },
              {
                problem: {
                  en: "ufcstats.com refuses requests that don't come from a real browser window, so the job can't run on GitHub Actions.",
                  es: "ufcstats.com rechaza las solicitudes que no vienen de una ventana real de navegador, así que el proceso no puede correr en GitHub Actions.",
                },
                fix: {
                  en: "It runs on my PC and pushes only the data folder to GitHub. It waits 15 seconds between ufc.com requests and skips anything it has already saved.",
                  es: "Corre en mi PC y solo sube la carpeta de datos a GitHub. Espera 15 segundos entre solicitudes a ufc.com y se salta todo lo que ya guardó.",
                },
              },
              {
                problem: {
                  en: "Fantasy fights needed the model's chance for any two fighters, while the model and its stats stay private.",
                  es: "Las peleas de fantasía necesitaban la probabilidad del modelo para cualquier par de peleadores, sin que el modelo ni sus estadísticas salieran de mi PC.",
                },
                fix: {
                  en: "Every Monday the pipeline scores all 119,000 allowed pairs of 800 active fighters on my PC. The site only downloads the percentages, about 2 KB per fighter.",
                  es: "Cada lunes el pipeline calcula los 119,000 pares permitidos de 800 peleadores activos en mi PC. El sitio solo descarga los porcentajes, unos 2 KB por peleador.",
                },
              },
            ],
          },
        ],
      },
    ],
    outcome: {
      title: { en: "Results So Far", es: "Resultados hasta ahora" },
      body: {
        en: "Tested the way the site works, trained again before every card with only the fights up to then, the model picked 67.9% of the winners on 1,824 fights from 2023 to December 2026. The betting favorite won 69.7%.\nOn the same clean data, the class project's stats-only model got 63.6% and the site's model 67.5%, so the new model closed most of the gap to the favorite without using the odds. The site went live in December 2026 and updates itself every week.",
        es: "Evaluado como funciona el sitio, entrenado de nuevo antes de cada cartelera solo con las peleas hasta entonces, el modelo acertó al ganador en 67.9% de 1,824 peleas de 2023 a diciembre de 2026. El favorito de las apuestas ganó 69.7%.\nCon los mismos datos limpios, el modelo de solo estadísticas del proyecto de clase llegó a 63.6% y el del sitio a 67.5%, así que el nuevo modelo cerró la mayor parte de la distancia con el favorito sin usar los momios. El sitio salió en vivo en diciembre de 2026 y se actualiza solo cada semana.",
      },
      stats: [
        { value: "67.9%", label: { en: "Winners picked, 1,824 fights", es: "Ganadores acertados, 1,824 peleas" } },
        { value: "69.7%", label: { en: "Betting favorite, same fights", es: "Favorito de las apuestas, mismas peleas" } },
        { value: "9,000+", label: { en: "UFC fights in the history", es: "Peleas de UFC en el historial" } },
        { value: "2", label: { en: "Languages, English and Spanish", es: "Idiomas, inglés y español" } },
      ],
    },
  }, // RAVEN

  {
    slug: "steam-dataset-project",
    category: "academic",
    featured: false,
    hidden: false,
    url: "https://github.com/MarcoBosglez/steam-support-vs-reviews",
    heroImage: "/work/steam-reviews-window.webp",
    heroImageLight: "/work/steam-reviews-window-light.webp",
    tags: ["Python", "Polars", "Numpy", "Data Analysis"],
    title: { en: "Steam Data Set Project", es: "Proyecto Dataset de Steam" },
    kindLabel: { en: "Master's Project", es: "Proyecto de Maestría" },
    years: "2026",
    startYear: 2026,
    pitch: {
      en: "An ongoing group data-analysis project exploring a 100K+ Steam games dataset and 194K+ reviews to examine whether game support correlates with player reach and reviews.",
      es: "Un proyecto grupal de análisis de datos sobre un dataset de 100K+ juegos de Steam y 194K+ reseñas para analizar si el soporte del juego se relaciona con alcance y reseñas.",
    },
    tldr: {
      problem: {
        en: "Game developers benefit from knowing whether investing in support features (languages, platforms, modding) actually matters to players.",
        es: "A los desarrolladores les sirve saber si invertir en soporte (idiomas, plataformas, modding) realmente importa a los jugadores.",
      },
      built: {
        en: "A Python/Polars analysis workflow across 100K+ games and 194K+ fetched Steam reviews to test support and review patterns.",
        es: "Un flujo de análisis en Python y Polars sobre 100K+ juegos y 194K+ reseñas obtenidas de Steam para evaluar patrones de soporte y reseñas.",
      },
      result: {
        en: "Found that players rarely mention support directly in reviews, leading us to measure reach across 10+ review thresholds instead.",
        es: "Observamos que los jugadores casi no mencionan el soporte en reseñas, por lo que medimos alcance en juegos con 10+ reseñas frente a niveles de soporte.",
      },
    },
    role: { en: "researcher + developer", es: "investigador + desarrollador" },
    timeline: { label: { en: "2026", es: "2026" } },
    team: { label: { en: "4-person team", es: "equipo de 4 personas" } },
    status: { text: { en: "done", es: "acabado" } },
    sections: [
      {
        kicker: { en: "why it existed", es: "por qué existió" },
        title: {
          en: "Built for DigiPen's MSCS Data Analysis course with a 100K+ entry dataset and a shared interest in games.",
          es: "Realizado para el curso de Análisis de Datos en la maestría MSCS de DigiPen con un dataset de 100K+ registros e interés compartido en videojuegos.",
        },
        blocks: [
          {
            type: "text",
            text: {
              en: "Our four-person team needed a dataset of at least 100,000 rows to apply data-analysis techniques in class, and games were a natural fit for everyone.",
              es: "Nuestro equipo de cuatro personas necesitaba un dataset de al menos 100,000 filas para aplicar técnicas del curso, y los videojuegos encajaban bien con el grupo.",
            },
          },
        ],
      },
      {
        kicker: { en: "what i did", es: "qué hice" },
        title: {
          en: "Used Jupyter Notebook and Polars in Python to explore 100K+ titles and 194K+ Steam reviews around game support.",
          es: "Usé Jupyter Notebook y Polars en Python para analizar 100K+ títulos y 194K+ reseñas de Steam en torno al soporte de juegos.",
        },
        blocks: [
          {
            type: "bullets",
            items: {
              en: [
                "Investigated whether broader support (languages, platforms, modding) aligns with stronger review outcomes",
                "Collected over 194K reviews via Steam's public API to supplement the game catalog",
                "Cleaned data, engineered features, and analyzed groups and sentiment in Python/Polars",
              ],
              es: [
                "Analicé si un mayor soporte (idiomas, plataformas, modding) se relaciona con mejores reseñas",
                "Obtuve más de 194K reseñas desde la API pública de Steam para complementar el catálogo",
                "Limpié datos, creé variables útiles y analicé grupos y sentimiento con Python y Polars",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "how", es: "cómo" },
        title: {
          en: "Structured across milestones from data collection and cleaning to feature engineering and analysis.",
          es: "Organizado por hitos desde recolección y limpieza de datos hasta ingeniería de variables y análisis.",
        },
        blocks: [
          {
            type: "steps",
            items: {
              en: [
                "Gathered the 100K+ game dataset and pulled 194K+ reviews from Steam's public API",
                "Cleaned missing/inconsistent fields and prepared structured datasets in Polars",
                "Engineered support and engagement features for group comparisons and sentiment checks",
                "Running further modeling and milestone evaluations [TODO: update current milestone status]",
              ],
              es: [
                "Reunimos el dataset de 100K+ juegos y extrajimos 194K+ reseñas de la API pública de Steam",
                "Limpiamos campos inconsistentes y preparamos estructuras tabulares con Polars",
                "Creamos variables de soporte y alcance para comparar grupos y revisar sentimiento",
                "Continuamos con análisis y cierres de hitos [TODO: actualiza el estado actual del hito]",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "hard parts", es: "lo difícil" },
        title: {
          en: "Players rarely write reviews about support—even when support matters.",
          es: "Los jugadores rara vez escriben reseñas sobre soporte, incluso cuando importa.",
        },
        blocks: [
          {
            type: "challenges",
            items: [
              {
                problem: {
                  en: "Review text didn't directly talk about game support enough to rely on review mentions alone.",
                  es: "El texto de las reseñas no mencionaba lo suficiente el soporte como para depender solo de menciones directas.",
                },
                fix: {
                  en: "Used reach—specifically games hitting 10+ reviews—as a proxy metric compared across support levels.",
                  es: "Usamos el alcance—juegos que superan las 10+ reseñas—como métrica comparativa entre niveles de soporte.",
                },
              },
            ],
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: {
          en: "Ongoing analysis with early findings on reach and support.",
          es: "Análisis en curso con primeros hallazgos sobre alcance y soporte.",
        },
        blocks: [
          {
            type: "text",
            text: {
              en: "Active project—I'll update this section with final numbers and conclusions as we finish the remaining milestones.",
              es: "Proyecto activo; actualizaré esta sección con métricas finales y conclusiones al cerrar los siguientes hitos.",
            },
          },
        ],
      },
    ],
  }, // STEAM DATASET

  {
    slug: "a-star-pathfinding",
    category: "academic",
    featured: false,
    heroImage: "/work/astar-pathfinding-window.webp",
    heroImageLight: "/work/astar-pathfinding-window-light.webp",
    demoUrl: "/demos/astarpathfinding/index.html",
    tags: ["C++20", "A* Algorithm", "Pathfinding", "Game AI"],
    title: { en: "A* Pathfinding", es: "Pathfinding con A*" },
    kindLabel: { en: "Master's Project", es: "Proyecto de Maestría" },
    years: "2026",
    startYear: 2026,
    pitch: {
      en: "A high-performance A* pathfinder on 2D grid maps, tuned until it ran about 3x faster than the instructor's reference solution.",
      es: "Un pathfinder A* de alto rendimiento sobre mapas de cuadrícula 2D, ajustado hasta correr unas 3 veces más rápido que la solución de referencia del instructor.",
    },
    tldr: {
      problem: {
        en: "Build a fast A* pathfinder for DigiPen's AI for Games course.",
        es: "Construir un pathfinder A* rápido para el curso de IA para Videojuegos de DigiPen.",
      },
      built: {
        en: "A C++ grid pathfinder with selectable heuristics, path straightening and curve smoothing, plus a stack of speed optimizations.",
        es: "Un pathfinder de cuadrícula en C++ con heurísticas intercambiables, enderezado de rutas y suavizado de curvas, además de una serie de optimizaciones de velocidad.",
      },
      result: {
        en: "0.74 ms per search on average, versus 2.25 ms for the reference solution: about 3x faster.",
        es: "0.74 ms por búsqueda en promedio, frente a 2.25 ms de la solución de referencia: unas 3 veces más rápido.",
      },
    },
    role: { en: "developer", es: "desarrollador" },
    timeline: { label: { en: "2026 · ~30 hours", es: "2026 · ~30 horas" } },
    team: { label: { en: "solo", es: "solo" } },
    status: { text: { en: "completed", es: "completado" } },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "Finding the Fastest Path", es: "Encontrar la ruta más rápida" },
        blocks: [
          {
            type: "text",
            text: {
              en: "Another project for the **AI for Games** course at DigiPen, taught by Steve Rabin. We had to build an A* pathfinder using the techniques from class, and speed was part of the challenge.\nSo the goal wasn't just a path that works. It was a path that works, looks natural, and gets found as fast as possible.",
              es: "Otro proyecto para el curso de **IA para Videojuegos** en DigiPen, impartido por Steve Rabin. Teníamos que construir un pathfinder A* usando las técnicas de clase, y la velocidad era parte del reto.\nAsí que el objetivo no era solo una ruta que funcione. Era una ruta que funcione, se vea natural y se encuentre lo más rápido posible.",
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Find correct, natural-looking paths on 2D grid maps",
                "Make it as fast as possible",
                "Beat the instructor's reference solution",
              ],
              es: [
                "Encontrar rutas correctas y de apariencia natural en mapas de cuadrícula 2D",
                "Hacerlo lo más rápido posible",
                "Superar la solución de referencia del instructor",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Pathfinder", es: "Pathfinder" },
        title: { en: "What It Does", es: "Qué hace" },
        blocks: [
          {
            type: "text",
            text: {
              en: "It runs **A* search** on an 8-way grid. Straight moves cost 1 and diagonals cost √2, and a diagonal is only allowed when both cells beside it are open, so paths never cut wall corners. I tested it on the course's map suites, including large game-style maps.",
              es: "Ejecuta **búsqueda A*** sobre una cuadrícula de 8 direcciones. Los movimientos rectos cuestan 1 y los diagonales √2, y una diagonal solo se permite cuando las dos celdas a sus lados están libres, así que las rutas nunca cortan esquinas de paredes. Lo probé con los conjuntos de mapas del curso, incluyendo mapas grandes al estilo de un videojuego.",
            },
          },
          {
            type: "bullets",
            title: { en: "Heuristics you can switch between", es: "Heurísticas intercambiables" },
            style: "dot",
            items: {
              en: [
                "Octile, Manhattan, Chebyshev and Euclidean",
                "An intentionally inconsistent heuristic, for testing",
                "A heuristic weight that trades path quality for speed",
              ],
              es: [
                "Octile, Manhattan, Chebyshev y Euclidiana",
                "Una heurística deliberadamente inconsistente, para pruebas",
                "Un peso heurístico que cambia calidad de ruta por velocidad",
              ],
            },
          },
          {
            type: "bullets",
            title: { en: "Making paths look natural", es: "Hacer que las rutas se vean naturales" },
            style: "arrow",
            items: {
              en: [
                "**Rubberbanding** drops a middle waypoint whenever the rectangle between its two neighbors is free of walls, leaving long straight runs",
                "**Catmull-Rom spline smoothing** adds three spline points between each pair of waypoints, turning grid zigzags into curves an agent can follow",
                "Extra points are added back between waypoints that end up too far apart, so smoothing stays accurate after rubberbanding",
              ],
              es: [
                "**Rubberbanding** quita un waypoint intermedio cuando el rectángulo entre sus dos vecinos está libre de paredes, dejando tramos rectos largos",
                "El **suavizado con splines Catmull-Rom** agrega tres puntos de spline entre cada par de waypoints, convirtiendo los zigzags de la cuadrícula en curvas que un agente puede seguir",
                "Se reinsertan puntos extra entre waypoints que quedan demasiado separados, para que el suavizado siga siendo preciso después del rubberbanding",
              ],
            },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "Debugging", es: "Depuración" },
            text: {
              en: "A visual debug mode in the Rabin Engine colors the open and closed lists on the grid, and a single-step mode lets you watch the search one step at a time.",
              es: "Un modo de depuración visual en el Rabin Engine colorea las listas abierta y cerrada sobre la cuadrícula, y un modo paso a paso permite ver la búsqueda un paso a la vez.",
            },
          },
        ],
      },
      {
        kicker: { en: "Demo", es: "Demo" },
        title: { en: "Try It in Your Browser", es: "Pruébalo en tu navegador" },
        blocks: [
          {
            type: "text",
            text: {
              en: "This is a direct JavaScript port of the same code, running right here on the course test maps. Drag the start and goal, draw walls, or switch maps, heuristics and smoothing to see what changes.\nThe full demo page (**see it live** at the top) also has a benchmark: it times 200 random start and goal pairs on the current map, or 40 on the big ones. Those times are JavaScript in your browser, so they won't match the C++ numbers further down.",
              es: "Este es un port directo a JavaScript del mismo código, corriendo aquí mismo sobre los mapas de prueba del curso. Arrastra el inicio y la meta, dibuja paredes o cambia de mapa, heurística y suavizado para ver qué cambia.\nLa página completa del demo (**verlo en vivo** arriba) también tiene un benchmark: mide 200 pares aleatorios de inicio y meta en el mapa actual, o 40 en los mapas grandes. Esos tiempos son de JavaScript en tu navegador, así que no van a coincidir con los números de C++ más abajo.",
            },
          },
          {
            type: "demo",
            src: "/demos/astarpathfinding/index.html?embed=1&map=office",
            title: { en: "A* pathfinding demo", es: "Demo de pathfinding con A*" },
            channel: "astar",
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Making It ~3x Faster", es: "Hacerlo ~3 veces más rápido" },
        blocks: [
          {
            type: "text",
            text: {
              en: "Once it worked, the rest was speed. None of these change what A* does. They change how the data is stored and accessed.",
              es: "Una vez que funcionó, lo demás fue velocidad. Ninguno de estos cambios altera lo que hace A*. Cambian cómo se almacenan y acceden los datos.",
            },
          },
          {
            type: "text",
            text: {
              en: "**1. Bucket Priority Queue**\n - Used buckets instead of a binary heap: the open list groups nodes into buckets 0.125 units of f wide, so pushing a node takes constant time.\n - Outdated entries aren't removed, they're just skipped when they come up.",
              es: "**1. Cola de prioridad por buckets**\n - Usé buckets en lugar de un heap binario: la lista abierta agrupa los nodos en buckets de 0.125 unidades de f, así que insertar un nodo toma tiempo constante.\n - Las entradas viejas no se borran, solo se saltan cuando salen.",
            },
          },
          {
            type: "text",
            text: {
              en: "**2. Search IDs**\n - Instead of resetting the whole grid between searches, each search gets an ID, so starting a new one costs almost nothing.",
              es: "**2. IDs de búsqueda**\n - En lugar de reiniciar toda la cuadrícula entre búsquedas, cada búsqueda recibe un ID, así que empezar una nueva casi no cuesta nada.",
            },
          },
          {
            type: "text",
            text: {
              en: "**3. Precomputed Neighbor Bitmasks**\n - When a map loads, every cell stores an 8-bit mask of its legal moves, so expanding a node is just a loop over the set bits (using C++20's <bit> header and std::countr_zero).",
              es: "**3. Bitmasks de vecinos precalculados**\n - Al cargar un mapa, cada celda guarda una máscara de 8 bits con sus movimientos válidos, así que expandir un nodo es solo recorrer los bits encendidos (usando el header <bit> de C++20 y std::countr_zero).",
            },
          },
          {
            type: "text",
            text: {
              en: "**4. Direction-Based Pruning**\n - Each node stores the direction it was reached from, and moves that double back toward its parent are masked out before they're even tried.",
              es: "**4. Poda basada en dirección**\n - Cada nodo guarda la dirección desde la que se llegó a él, y los movimientos que regresan hacia su padre se descartan con la máscara antes de intentarlos.",
            },
          },
          {
            type: "text",
            text: {
              en: "**5. Compact, Cache-Friendly Nodes**\n - 16-byte nodes in one flat, pre-allocated array, with memory reused between searches.\n - Plus a fast path for the Octile heuristic that skips the function-pointer call.",
              es: "**5. Nodos compactos, amigables con la caché**\n - Nodos de 16 bytes en un arreglo plano preasignado, con memoria reutilizada entre búsquedas.\n - Más una ruta rápida para la heurística Octile que evita la llamada por puntero a función.",
            },
          },
        ],
      },
      {
        kicker: { en: "Lessons", es: "Lecciones" },
        title: { en: "Data Layout Matters", es: "La disposición de los datos importa" },
        blocks: [
          {
            type: "callout",
            tone: "win",
            title: { en: "What I learned", es: "Lo que aprendí" },
            text: {
              en: "How much data layout and memory access matter for speed. The same algorithm got about 3x faster through data-structure choices alone.",
              es: "Cuánto importan la disposición de los datos y el acceso a memoria para la velocidad. El mismo algoritmo se volvió unas 3 veces más rápido solo por decisiones de estructuras de datos.",
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: { en: "About 3x Faster Than the Reference", es: "Unas 3 veces más rápido que la referencia" },
        blocks: [
          {
            type: "text",
            text: {
              en: "On the course speed test, in the original C++ build, my pathfinder averaged **0.74 ms** per search against **2.25 ms** for the instructor's reference solution. Those are the averages from my test logs.\nSame algorithm, same grid sizes. The whole difference came from data structures and memory layout.",
              es: "En la prueba de velocidad del curso, con la versión original en C++, mi pathfinder promedió **0.74 ms** por búsqueda contra **2.25 ms** de la solución de referencia del instructor. Son los promedios de mis registros de pruebas.\nMismo algoritmo, mismos tamaños de cuadrícula. Toda la diferencia vino de las estructuras de datos y la disposición en memoria.",
            },
          },
          {
            type: "stats",
            items: [
              { value: "0.74 ms", label: { en: "My A*, per search", es: "Mi A*, por búsqueda" } },
              { value: "2.25 ms", label: { en: "Reference solution", es: "Solución de referencia" } },
              { value: "~3x", label: { en: "Faster", es: "Más rápido" } },
              { value: "~30h", label: { en: "Of work", es: "De trabajo" } },
            ],
          },
        ],
      },
    ],
  }, // A*

  {
    slug: "rock-em",
    category: "academic",
    featured: false,
    heroImage: "/work/rock-em-robots-window.webp",
    heroImageLight: "/work/rock-em-robots-window-light.webp",
    url: "https://github.com/MarcoBosglez/rockem-web",
    demoUrl: "https://marcobosglez.github.io/rockem-web/",
    tags: ["C++", "Behavior Trees", "Game AI", "DirectX", "Blender"],
    title: { en: "Rock 'Em", es: "Rock 'Em" },
    kindLabel: { en: "Master's Project", es: "Proyecto de Maestría" },
    years: "2026",
    startYear: 2026,
    pitch: {
      en: "An Unscripted AI Boxing Fight Simulation using Behavior Trees",
      es: "Una Simulación de Pelea de Box no scripteada usando Árboles de Comportamiento",
    },
    tldr: {
      problem: {
        en: "Build a 3D simulation for DigiPen's AI for Games course that puts game AI techniques into practice.",
        es: "Construir una simulación 3D para el curso de IA para Videojuegos de DigiPen que pusiera en práctica técnicas de IA de videojuegos.",
      },
      built: {
        en: "A 'Rock 'Em Sock 'Em'-inspired boxing match in C++ where 5 behavior trees drive the boxers, the crowd, and the arena's general environment.",
        es: "Una pelea de box inspirada en 'Rock 'Em Sock 'Em' hecha en C++, donde 5 árboles de comportamiento manejan a los boxeadores, la multitud, y comportamiento general de la arena.",
      },
      result: {
        en: "Winner for most fun class projects contest, awarded extra credit.",
        es: "Ganador del concurso de proyectos más divertidos de la clase, otorgado crédito extra.",
      },
    },
    role: { en: "developer", es: "desarrollador" },
    timeline: { label: { en: "2026 · ~40 hours", es: "2026 · ~40 horas" } },
    team: { label: { en: "solo", es: "solo" } },
    status: { text: { en: "completed", es: "completado" } },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "Inspiration", es: "Inspiración" },
        blocks: [
          {
            type: "text",
            text: {
              en: "This was a project for the **AI for Games** course in my Master's at DigiPen, taught by Steve Rabin. The assignment: build a 3D simulation that shows off game AI techniques.\nI went with a boxing match inspired by the classic **Rock 'Em Sock 'Em Robots** toy. The catch I gave myself was that nothing is scripted. Every punch, block, retreat and victory dance had to come from the agents' own decisions. And so, there is a random chance for every action, which leads to fights that play out differently every time.",
              es: "Este fue un proyecto para el curso de **IA para Videojuegos** en mi maestría en DigiPen, impartido por Steve Rabin. La tarea: construir una simulación 3D que mostrara técnicas de IA de videojuegos.\nElegí una pelea de box inspirada en el clásico juguete **Rock 'Em Sock 'Em Robots**. La restricción que me puse fue que nada estuviera guionado. Cada golpe, bloqueo, retirada y baile de victoria tenía que venir de las decisiones propias de los agentes. Y así, hay una probabilidad aleatoria para cada acción, lo que lleva a peleas que se desarrollan de manera diferente cada vez.",
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Put behavior trees and blackboards into practice",
                "Make fights that play out differently every time",
                "Have the whole arena react to the match, not just the boxers",
              ],
              es: [
                "Poner en práctica árboles de comportamiento y blackboards",
                "Lograr peleas que se desarrollen distinto cada vez",
                "Que toda la arena reaccione a la pelea, no solo los boxeadores",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "The Match", es: "La Pelea" },
        title: { en: "NPC Behavior", es: "Comportamiento de NPCs" },
        blocks: [
          {
            type: "text",
            text: {
              en: "Two NPC boxers (Red and Blue) fight each other while the rest of the arena reacts to how the match is going.",
              es: "Dos boxeadores NPC, Rojo y Azul, pelean entre sí mientras el resto de la arena reacciona a cómo va la pelea.",
            },
          },
          {
            type: "bullets",
            style: "check",
            items: {
              en: [
                "**Two AI boxers** that punch, block, step in and back off, and do a victory dance when they win",
                "**96 spectators** on tiered red and blue bleachers. They wave during the fight, and at the end the winning side cheers while the losing side sits still",
                "**115 ring lights** that follow a leader around a square path, then switch to the winner's color",
                "**KO birds**: a V formation of birds that circles the knocked-out boxer, cartoon-style. This was an extra-credit addition as I needed to include formations and fits well with the theme of the match",
              ],
              es: [
                "**Dos boxeadores con IA** que golpean, bloquean, avanzan y retroceden, y bailan de victoria cuando ganan",
                "**96 espectadores** en gradas escalonadas rojas y azules. Agitan los brazos durante la pelea, y al final el lado ganador celebra mientras el lado perdedor se queda quieto",
                "**115 luces del ring** que siguen a un líder por un camino cuadrado, y luego cambian al color del ganador",
                "**Pájaros de KO**: una formación en V de pájaros que da vueltas alrededor del boxeador noqueado, estilo caricatura. Esta fue una adición de crédito extra ya que necesitaba incluir formaciones y se integra bien con el tema de la pelea",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Demo", es: "Demo" },
        title: { en: "Watch A Match!", es: "Mira una Pelea!" },
        blocks: [
          {
            type: "text",
            text: {
              en: "Here's a web version of the match, running in your browser. To watch it full screen, use **see it live** at the top.",
              es: "Aquí hay una versión web de la pelea, corriendo en tu navegador. Para verla en pantalla completa, usa **verlo en vivo** arriba.",
            },
          },
          {
            type: "text",
            text: {
              en: "You can drag the camera for different viewing angles.",
              es: "Puedes arrastrar la cámara para diferentes angulos de vistas.",
            },
          },
          {
            type: "demo",
            src: "https://marcobosglez.github.io/rockem-web/?autoplay",
            title: { en: "Rock 'Em: behavior tree boxing demo", es: "Rock 'Em: demo de box con árboles de comportamiento" },
            aspect: "16/9",
            allow: "autoplay; fullscreen",
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Building the Behavior Trees", es: "Construyendo los Árboles de Comportamiento" },
        blocks: [
          {
            type: "text",
            text: {
              en: "**1. Behavior Trees**\n - Built **5 trees** (Red Boxer, Blue Boxer, Boxing Crowd, Lights, KO Birds) out of about **25 custom nodes**.\n - **Control flow:** Selector, Sequencer, Parallel Sequencer, and a Random Selector that lets the boxers pick a different punch combo each time, so fights don't feel repetitive.\n - **Decorators:** health checks, enemy-health checks, win/lose/match-over checks, delays and repeaters.\n - **Leaf actions:** left/right punch, block, step forward/back, die, victory dance, cheer, wave and the light patterns.",
              es: "**1. Árboles de Comportamiento**\n - Construí **5 árboles** (Boxeador Rojo, Boxeador Azul, Multitud, Luces, Pájaros de KO) con cerca de **25 nodos personalizados**.\n - **Flujo de control:** Selector, Secuenciador, Secuenciador Paralelo, y un Selector Aleatorio que deja a los boxeadores elegir una combinación de golpes distinta cada vez, para que las peleas no se sientan repetitivas.\n - **Decoradores:** chequeos de vida, chequeos de vida del rival, chequeos de victoria/derrota/fin de pelea, delays y repetidores.\n - **Acciones hoja:** golpe izquierdo/derecho, bloqueo, avanzar/retroceder, morir, baile de victoria, celebrar, saludar y los patrones de luces.",
            },
          },
          {
            type: "text",
            text: {
              en: "**2. Blackboard Data**\n - Each agent stores its own health, stamina, blocking state and formation slot.\n - Other agents can read that data, which is how a boxer knows its opponent is down.",
              es: "**2. Datos en el Blackboard**\n - Cada agente guarda su propia vida, resistencia, estado de bloqueo y lugar en la formación.\n - Otros agentes pueden leer esos datos, que es como un boxeador sabe que su rival está noqueado.",
            },
          },
          {
            type: "text",
            text: {
              en: "**3. Combat Logic**\n - Punches check range against the closest opponent and cost stamina.\n - A blocked hit does a third of the damage, and hits and blocks play different sounds.\n - The boxer's model switches between idle, punch and block poses.",
              es: "**3. Lógica de Combate**\n - Los golpes verifican el rango contra el rival más cercano y cuestan resistencia.\n - Un golpe bloqueado hace un tercio del daño, y los golpes y bloqueos reproducen sonidos distintos.\n - El modelo del boxeador cambia entre poses de reposo, golpe y bloqueo.",
            },
          },
          {
            type: "text",
            text: {
              en: "**4. Formation Movement (extra credit)**\n - The ring lights follow a leader around the ring, and the KO birds fly in a wedge formation around the fallen boxer.",
              es: "**4. Movimiento en Formación (puntos extra)**\n - Las luces del ring siguen a un líder alrededor del ring, y los pájaros de KO vuelan en formación de cuña alrededor del boxeador caído.",
            },
          },
        ],
      },
      {
        kicker: { en: "Lessons", es: "Lecciones" },
        title: { en: "My First Custom Engine", es: "Mi Primer Engine Personalizado" },
        blocks: [
          {
            type: "challenges",
            items: [
              {
                problem: {
                  en: "This was my first time working in a custom C++ engine (the course's Rabin Engine, built on DirectX) instead of Unity. No visual editor and no live debugging.",
                  es: "Era la primera vez que trabajaba en un engine personalizado de C++ (el Rabin Engine del curso, construido sobre DirectX) en lugar de Unity. Sin editor visual y sin debugging en vivo.",
                },
                fix: {
                  en: "I positioned models, tuned movement and converted assets by hand. I modeled the boxers myself in **Blender**, exported them to FBX and converted them into the engine's DirectX format, plus WAV audio for punches, blocks, swooshes and crowd ambience.",
                  es: "Posicioné modelos, ajusté el movimiento y convertí assets a mano. Modelé los boxeadores yo mismo en **Blender**, los exporté a FBX y los convertí al formato DirectX del engine, además de audio WAV para golpes, bloqueos, swooshes y ambiente de multitud.",
                },
              },
            ],
          },
          {
            type: "callout",
            tone: "win",
            title: { en: "What I learned", es: "Lo que aprendí" },
            text: {
              en: "Doing everything by hand taught me a lot about how AI decision structures actually run under the hood.",
              es: "Hacer todo a mano me enseñó mucho sobre cómo funcionan en realidad las estructuras de decisión de IA por dentro.",
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: { en: "Top 4 Most Fun in Class!", es: "¡Top 4 Más Divertido de la Clase!" },
        blocks: [
          {
            type: "text",
            text: {
              en: "The final match runs entirely on its own: the boxers fight, the crowd reacts, the lights crown the winner and the birds circle whoever got knocked out.\nThe class voted it one of the **top 4 most fun projects**, which won the extra credit contest.",
              es: "La pelea final corre completamente sola: los boxeadores pelean, la multitud reacciona, las luces coronan al ganador y los pájaros rodean a quien haya sido noqueado.\nLa clase lo votó como uno de los **4 proyectos más divertidos**, lo que ganó el concurso de puntos extra.",
            },
          },
          {
            type: "stats",
            items: [
              { value: "Top 4", label: { en: "Most fun, by class vote", es: "Más divertido, según votación de la clase" } },
              { value: "5", label: { en: "Behavior trees", es: "Árboles de comportamiento" } },
              { value: "~25", label: { en: "Custom nodes", es: "Nodos personalizados" } },
              { value: "96", label: { en: "Spectators reacting", es: "Espectadores reaccionando" } },
            ],
          },
        ],
      },
    ],
  }, // ROCK EM

  {
    slug: "spotify-banner",
    category: "professional",
    heroImage: "/work/spotify-banner-window.webp",
    heroImageLight: "/work/spotify-banner-window-light.webp",
    tags: ["HTML", "CSS", "JavaScript", "GitHub"],
    title: { en: "Spotify Banner for ONErpm", es: "Banner de Spotify para ONErpm" },
    kindLabel: { en: "Banner Design", es: "Diseño de Banner" },
    url: "https://github.com/MarcoBosglez/banner-interactivo",
    demoUrl: "https://marcobosglez.github.io/banner-interactivo/",
    years: "2025",
    startYear: 2025,
    pitch: {
      en: "High-visibility Spotify promotional banners for music distribution campaigns, with repeatable release assets.",
      es: "Banners promocionales de alta visibilidad en Spotify para campañas de distribución musical, con assets reutilizables por lanzamiento.",
    },
    tldr: {
      problem: {
        en: "Release campaigns needed pixel-perfect promo banners fast, and regenerating them by hand for every release didn't scale.",
        es: "Las campañas de lanzamiento necesitaban banners promocionales al pixel y con rapidez, y regenerarlos a mano en cada lanzamiento no escalaba.",
      },
      built: {
        en: "Hand-written HTML/CSS banner templates with helper scripts, so swapping artwork and copy per release didn't mean starting over.",
        es: "Plantillas en HTML/CSS a mano con scripts de apoyo, para que cambiar arte y texto por lanzamiento no significara empezar de cero.",
      },
      result: {
        en: "Reusable promo assets for the label — future releases could be regenerated without a redesign.",
        es: "Assets promocionales reutilizables para el sello — los lanzamientos futuros podían regenerarse sin rediseñar.",
      },
    },
    role: { en: "design + front-end", es: "diseño + front-end" },
    timeline: { label: { en: "2025", es: "2025" } },
    team: { label: { en: "solo", es: "en solitario" } },
    status: { text: { en: "shipped", es: "lanzado" } },
    sections: [
      {
        kicker: { en: "why it existed", es: "por qué existió" },
        title: {
          en: "Client Contact",
          es: "Contacto con el Cliente",
        },
        blocks: [
          {
            type: "text",
            text: {
              en: "Music Distribution company [OneRPM](https://onerpm.com/) approached me to work to design and implement an HTML/CSS/JS banner for one of their recent Spotify campagins. The purpose was to allow Spotify users to interact with the banner in a way they could select an optiom from the custom banner and redirect them to a Spotify custom playlist made by OneRPM.",
              es: "La distribuidora musical [OneRPM](https://onerpm.com/) me contactó para diseñar e implementar un banner en HTML/CSS/JS para una de sus campañas recientes en Spotify. El objetivo era que los usuarios de Spotify pudieran interactuar con el banner, eligiendo una opción desde el banner personalizado, para ser redirigidos a una playlist personalizada de Spotify hecha por OneRPM.",
            },
          },
          {
            type: "beforeAfter",
            before: {
              en: "one-off banners, redone from scratch each time",
              es: "banners aislados, rehechos desde cero cada vez",
            },
            goal: {
              en: "reusable promo assets for the label",
              es: "assets promocionales reutilizables para el sello",
            },
          },
        ],
      },
      {
        kicker: { en: "what i did", es: "qué hice" },
        title: {
          en: "Design & Implementation",
          es: "Diseño e Implementación",
        },
        blocks: [
          {
            type: "bullets",
            items: {
              en: [
                "Designed the banner layouts to campaign spec",
                "Built them in hand-written HTML/CSS for pixel control",
                "Wrote helper scripts so assets could be regenerated per release",
              ],
              es: [
                "Diseñé la maquetación de los banners según el brief de campaña",
                "Los construí en HTML/CSS a mano para control al pixel",
                "Escribí scripts de apoyo para regenerar los assets por lanzamiento",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "how", es: "cómo" },
        title: {
          en: "Shipped Product",
          es: "Producto Entregado",
        },
        blocks: [
          {
            type: "steps",
            items: {
              en: [
                "Layout conversations with client",
                "Final banner tweaks and iterations",
              ],
              es: [
                "Conversaciones de maquetación con el cliente",
                "Ajustes e iteraciones finales del banner",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: {
          en: "Reusable promo assets for the label.",
          es: "Assets promocionales reutilizables para el sello.",
        },
        blocks: [
          {
            type: "text",
            text: {
              en: "Reusable promo assets for the label — future releases could be regenerated without a redesign.",
              es: "Assets promocionales reutilizables para el sello — los lanzamientos futuros podían regenerarse sin rediseñar.",
            },
          },
        ],
      },
    ],
  }, // SPOTIFY BANNER

  {
    slug: "aws-rsh",
    category: "academic",
    featured: false,
    heroImage: "/work/amazon-recorder-window.webp",
    heroImageLight: "/work/amazon-recorder-window-light.webp",
    tags: ["React", "Material UI", "Java", "Spring", "Docker"],
    title: { en: "Amazon Recorder System Helper", es: "Amazon Recorder System Helper" },
    kindLabel: { en: "AWS Tooling", es: "Herramientas AWS" },
    url: "https://www.linkedin.com/feed/update/urn:li:activity:6943381454940753920/",
    years: "2022",
    startYear: 2022,
    pitch: {
      en: "A full-stack Amazon Connect extension my whole class built for Amazon Mexico, so call centers could keep track of every call.",
      es: "Una extensión full-stack de Amazon Connect que construyó toda mi clase para Amazon México, para que los call centers pudieran llevar registro de cada llamada.",
    },
    tldr: {
      problem: {
        en: "Amazon Mexico brought a real brief to our class: find new ideas for Amazon Connect, the platform call centers use to handle their calls.",
        es: "Amazon México le trajo un brief real a nuestra clase: encontrar nuevas ideas para Amazon Connect, la plataforma que usan los call centers para manejar sus llamadas.",
      },
      built: {
        en: "A full-stack extension to make, record and review calls, plus an FAQ that agents could check mid-call. I led the 5-person front-end team.",
        es: "Una extensión full-stack para hacer, grabar y revisar llamadas, más una sección de preguntas frecuentes que los agentes podían consultar a media llamada. Lideré el equipo de front-end de 5 personas.",
      },
      result: {
        en: "We delivered it, Amazon Mexico really liked it, and we filmed a commercial-style demo of the product.",
        es: "Lo entregamos, a Amazon México le encantó, y grabamos una demo estilo comercial del producto.",
      },
    },
    role: { en: "front-end team lead", es: "líder de equipo front-end" },
    timeline: { label: { en: "2022", es: "2022" } },
    team: { label: { en: "~25-person class (5 on front-end)", es: "clase de ~25 personas (5 en front-end)" } },
    status: { text: { en: "delivered", es: "entregado" } },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "A Real Client in a Classroom", es: "Un Cliente Real en un Salón de Clases" },
        blocks: [
          {
            type: "text",
            text: {
              en: "In 2022, during one of my last semesters of undergrad at **Tec de Monterrey (ITESM)** in Mexico City, people from Amazon Mexico came to one of my classes to assign us a project. They were looking for fresh ideas for **Amazon Connect**, the platform call centers use to handle all of their calls, recordings, etc.\nThe twist was that the whole class was the team. We simulated a real company: every group owned its own part of the product and we had to communicate constantly to deliver it. Looking back, it was pretty close to the project pipelines I later worked in on real teams.",
              es: "En 2022, durante uno de mis últimos semestres de licenciatura en el **Tec de Monterrey (ITESM)** en la Ciudad de México, gente de Amazon México vino a una de mis clases a asignarnos un proyecto. Buscaban ideas frescas para **Amazon Connect**, la plataforma que usan los call centers para manejar todas sus llamadas, grabaciones, etc.\nLa particularidad fue que todo el salón era el equipo. Simulamos una empresa real: cada grupo era dueño de su parte del producto y teníamos que comunicarnos constantemente para entregarlo. Visto en retrospectiva, se parecía bastante a los flujos de proyecto en los que luego trabajé en equipos reales.",
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Give Amazon Mexico new ideas for Amazon Connect",
                "Build a full-stack product as one class-sized company",
                "Practice working across teams like on a real project",
              ],
              es: [
                "Darle a Amazon México nuevas ideas para Amazon Connect",
                "Construir un producto full-stack como una sola empresa del tamaño de la clase",
                "Practicar el trabajo entre equipos como en un proyecto real",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Idea", es: "Idea" },
        title: { en: "Keeping Track of Every Call", es: "Llevando Registro de Cada Llamada" },
        blocks: [
          {
            type: "text",
            text: {
              en: "As a class, we decided to build a full-stack extension that captures call-center interactions, so a call center can actually keep track of its calls and use them for audits, coaching and performance reviews.\nWe looked at other products in the space for reference and pitched our own ideas on top. Basically: what features would a product like this need to feel complete?",
              es: "Como clase, decidimos construir una extensión full-stack que capturara las interacciones del call center, para que de verdad pudiera llevar registro de sus llamadas y usarlas para auditorías, coaching y evaluaciones de desempeño.\nVimos otros productos del rubro como referencia y propusimos nuestras propias ideas encima. En resumen: ¿qué funciones necesitaría un producto así para sentirse completo?",
            },
          },
          {
            type: "bullets",
            title: { en: "What it could do", es: "Qué podía hacer" },
            style: "check",
            items: {
              en: [
                "Make and record calls through an API",
                "Keep a history of calls for audits, coaching and performance reviews",
                "An FAQ section backed by a database, so agents could quickly answer the questions callers asked",
              ],
              es: [
                "Hacer y grabar llamadas a través de una API",
                "Mantener un historial de llamadas para auditorías, coaching y evaluaciones de desempeño",
                "Una sección de preguntas frecuentes respaldada por una base de datos, para que los agentes pudieran responder rápido a lo que preguntaban quienes llamaban",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Team", es: "Equipo" },
        title: { en: "A Whole Class as One Company", es: "Un Salón Entero como una Sola Empresa" },
        blocks: [
          {
            type: "text",
            text: {
              en: "The class, about 25 of us, was split into a **database** team, a **backend** team and a **front-end** team. I was assigned to the front-end group, five of us, though in practice we worked as a front-end/back-end mix to get things connected.\nAlong the way my teammates agreed to make me the leader of the group. Being responsible came naturally to me and I had the skills to keep the team moving, so I took it on.",
              es: "La clase, unos 25 de nosotros, se dividió en un equipo de **base de datos**, uno de **backend** y uno de **front-end**. A mí me tocó el grupo de front-end, cinco personas, aunque en la práctica trabajamos como una mezcla de front-end/backend para conectar todo.\nEn el camino, mis compañeros decidieron hacerme líder del grupo. Ser responsable me salía natural y tenía las habilidades para mantener al equipo avanzando, así que acepté.",
            },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "My role", es: "Mi rol" },
            text: {
              en: "Front-end team lead: assigning tasks and keeping our group in sync with the database and backend teams. On the code side, I personally built the app's layout and navigation, the main page and the FAQ page.",
              es: "Líder del equipo de front-end: asignaba tareas y mantenía a nuestro grupo sincronizado con los equipos de base de datos y backend. Del lado del código, yo mismo construí el layout y la navegación de la app, la página principal y la página de preguntas frecuentes.",
            },
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Execution & Teamwork", es: "Ejecución y Trabajo en Equipo" },
        blocks: [
          {
            type: "text",
            text: {
              en: "**1. Aligning With the Other Teams**\n - Worked with people from the database and backend groups to agree on what the project needed and to put together its architecture before building.",
              es: "**1. Alineándonos con los Otros Equipos**\n - Trabajé con gente de los grupos de base de datos y backend para acordar qué necesitaba el proyecto y armar su arquitectura antes de construir.",
            },
          },
          {
            type: "text",
            text: {
              en: "**2. Picking the Layout**\n - We had a lot of ideas for how the app should be laid out. In the end I made the call to go forward with my design: the style that was popular at the time, a big navigation menu on the left, where clicking a section swaps the main panel on the right to that section.",
              es: "**2. Eligiendo el Layout**\n - Teníamos muchas ideas de cómo debía verse la app. Al final tomé la decisión de avanzar con mi diseño: el estilo popular en ese momento, un menú de navegación grande a la izquierda, donde al hacer clic en una sección cambiaba el panel principal de la derecha a esa sección.",
            },
          },
          {
            type: "text",
            text: {
              en: "**3. Building the UI**\n - Used **Material UI** for **React** as our base of components, so we started from pieces that already worked and followed modern UI patterns.\n - I personally built that layout and its navigation, plus the **main page** and the **FAQ page**. The rest of the team built their sections on top of it.",
              es: "**3. Construyendo la UI**\n - Usamos **Material UI** para **React** como base de componentes, así que partimos de piezas que ya funcionaban y seguían patrones modernos de UI.\n - Yo mismo construí ese layout y su navegación, más la **página principal** y la **página de preguntas frecuentes**. El resto del equipo construyó sus secciones encima.",
            },
          },
          {
            type: "text",
            text: {
              en: "**4. Leading the Front-end Team**\n - Split the work into tasks and assigned them across the five of us, then kept checking in until everything was connected to the backend and database.",
              es: "**4. Liderando el Equipo de Front-end**\n - Dividí el trabajo en tareas y las repartí entre los cinco, y seguí dando seguimiento hasta que todo quedó conectado con el backend y la base de datos.",
            },
          },
          {
            type: "challenges",
            items: [
              {
                problem: {
                  en: "The hardest part wasn't the code. It was keeping a whole class aligned, and coming up with ideas that would actually give users a better experience.",
                  es: "La parte más difícil no fue el código. Fue mantener a todo un salón alineado, y llegar a ideas que de verdad le dieran a los usuarios una mejor experiencia.",
                },
                fix: {
                  en: "We kept talking with the other teams constantly and looked at how other products solved the same problems before deciding on our own approach.",
                  es: "Hablamos constantemente con los otros equipos y vimos cómo otros productos resolvían los mismos problemas antes de decidir nuestro propio enfoque.",
                },
              },
            ],
          },
          {
            type: "steps",
            items: {
              en: ["Brief from Amazon Mexico", "Architecture across teams", "Layout & UI", "Demo"],
              es: ["Brief de Amazon México", "Arquitectura entre equipos", "Layout y UI", "Demo"],
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: { en: "Amazon Mexico Liked It!", es: "¡A Amazon México le gustó!" },
        blocks: [
          {
            type: "text",
            text: {
              en: "We finished it! The end product looked like a real, simple platform where users could make and record calls, with an FAQ for agents to lean on during calls. Amazon Mexico really liked it, and we filmed a demo that works like a commercial for the product. It's on my LinkedIn.",
              es: "¡Lo terminamos! El producto final se veía como una plataforma real y sencilla donde los usuarios podían hacer y grabar llamadas, con una sección de preguntas frecuentes para que los agentes se apoyaran durante las llamadas. A Amazon México le encantó, y grabamos una demo que funciona como comercial del producto. Está en mi LinkedIn.",
            },
          },
          {
            type: "stats",
            items: [
              { value: "~25", label: { en: "Classmates working as one company", es: "Compañeros trabajando como una sola empresa" } },
              { value: "3", label: { en: "Teams (database, backend, front-end)", es: "Equipos (base de datos, backend, front-end)" } },
              { value: "5", label: { en: "Person front-end team I led", es: "Personas en el equipo de front-end que lideré" } },
            ],
          },
        ],
      },
    ],
  }, // AWS RSH

  {
    slug: "sentiment-analysis",
    category: "academic",
    featured: false,
    heroImage: "/work/ml-sentiment-window.webp",
    heroImageLight: "/work/ml-sentiment-window-light.webp",
    tags: ["Python", "NLTK", "NLP", "Bag of Words"],
    title: { en: "ML Sentiment Analysis", es: "Análisis de Sentimiento con ML" },
    kindLabel: { en: "NLP Study", es: "Estudio de PLN" },
    years: "2023",
    startYear: 2023,
    pitch: {
      en: "A university NLP study on mental-health tweets: 625 hand-labeled tweets and a model trained to tell positive from negative.",
      es: "Un estudio universitario de PLN sobre tweets de salud mental: 625 tweets etiquetados a mano y un modelo entrenado para distinguir lo positivo de lo negativo.",
    },
    tldr: {
      problem: {
        en: "How many people talk about mental health on social media, and is that conversation more positive or negative?",
        es: "¿Cuánta gente habla de salud mental en redes sociales, y esa conversación es más positiva o negativa?",
      },
      built: {
        en: "A hand-labeled set of 625 mental-health tweets and a bag-of-words model (Python/NLTK) trained to classify them, benchmarked against another model.",
        es: "Un conjunto de 625 tweets de salud mental etiquetados a mano y un modelo bag-of-words (Python/NLTK) entrenado para clasificarlos, comparado contra otro modelo.",
      },
      result: {
        en: "Roughly 70–80% accuracy for such a small dataset, and a clear lesson: more and better data would have made it better.",
        es: "Una precisión de más o menos 70–80% para un dataset tan pequeño, y una lección clara: más y mejores datos lo habrían mejorado.",
      },
    },
    role: { en: "developer + data collection", es: "desarrollador + recolección de datos" },
    timeline: { label: { en: "2023", es: "2023" } },
    team: { label: { en: "5 people", es: "5 personas" } },
    status: { text: { en: "completed", es: "completado" } },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "Why Mental Health Tweets?", es: "¿Por Qué Tweets de Salud Mental?" },
        blocks: [
          {
            type: "text",
            text: {
              en: "This was one of the main projects from my time at university, and honestly a fun one. For our class we had to find a big dataset (or scrape one ourselves) and run an NLP study on it.\nWe landed on a dataset with a huge list of tweets from **2018–2019** about pretty much everything: football, news, whatever people were talking about. Out of all those topics, we decided to focus on mental health.",
              es: "Este fue uno de los proyectos principales de mi época universitaria, y la verdad uno divertido. Para la clase teníamos que encontrar un dataset grande (o hacer scraping de uno nosotros mismos) y correr un estudio de PLN sobre él.\nTerminamos con un dataset con una lista enorme de tweets de **2018–2019** sobre prácticamente de todo: fútbol, noticias, lo que fuera que la gente estuviera comentando. De todos esos temas, decidimos enfocarnos en salud mental.",
            },
          },
          {
            type: "beforeAfter",
            goalLabel: { en: "questions", es: "preguntas" },
            goal: {
              en: [
                "How many people actually talk about mental health?",
                "Is the sentiment around mental health more positive or negative?",
                "Can a model detect these tweets and classify them as positive or negative?",
              ],
              es: [
                "¿Cuánta gente realmente habla de salud mental?",
                "¿El sentimiento alrededor de la salud mental es más positivo o negativo?",
                "¿Puede un modelo detectar estos tweets y clasificarlos como positivos o negativos?",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Data", es: "Datos" },
        title: { en: "From Thousands of Tweets to 625", es: "De Miles de Tweets a 625" },
        blocks: [
          {
            type: "text",
            text: {
              en: "First we filtered the dataset for words we could tie to mental health, like **\"health\"**, **\"depression\"**, **\"happiness\"**, **\"meds\"** and others.\nThen came the slow part: we went through the results by hand and ended up with **625 tweets**, each one read and labeled by a person. I personally did a lot of this labeling.",
              es: "Primero filtramos el dataset por palabras que pudiéramos asociar a salud mental, como **\"health\"**, **\"depression\"**, **\"happiness\"**, **\"meds\"** y otras.\nLuego vino la parte lenta: revisamos los resultados a mano y terminamos con **625 tweets**, cada uno leído y etiquetado por una persona. Yo hice personalmente gran parte de ese etiquetado.",
            },
          },
          {
            type: "bullets",
            title: { en: "Labels we used", es: "Etiquetas que usamos" },
            style: "dot",
            items: {
              en: ["Positive", "Negative", "Depressed", "Happy", "…plus a few other classification labels"],
              es: ["Positivo", "Negativo", "Deprimido", "Feliz", "…más algunas otras etiquetas de clasificación"],
            },
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Building & Training the Model", es: "Construyendo y Entrenando el Modelo" },
        blocks: [
          {
            type: "text",
            text: {
              en: "**1. Filtering**\n - Narrowed the full tweet dataset down to tweets with mental-health keywords.",
              es: "**1. Filtrado**\n - Redujimos el dataset completo de tweets a solo los que tenían palabras clave de salud mental.",
            },
          },
          {
            type: "text",
            text: {
              en: "**2. Hand-Labeling**\n - Read and labeled each of the 625 tweets, so the model had real human judgment to learn from.",
              es: "**2. Etiquetado a Mano**\n - Leímos y etiquetamos cada uno de los 625 tweets, para que el modelo tuviera juicio humano real del cual aprender.",
            },
          },
          {
            type: "text",
            text: {
              en: "**3. Training the Model**\n - Used **Python** and **NLTK** with a **bag-of-words** approach: each tweet becomes a count of the words in it, and those words get identified as positive or negative.\n - On top of that, we built and trained a model to classify the tweets.",
              es: "**3. Entrenando el Modelo**\n - Usamos **Python** y **NLTK** con un enfoque de **bag-of-words**: cada tweet se convierte en un conteo de las palabras que contiene, y esas palabras se identifican como positivas o negativas.\n - Sobre eso, construimos y entrenamos un modelo para clasificar los tweets.",
            },
          },
          {
            type: "text",
            text: {
              en: "**4. Benchmarking**\n - Compared our model against another model to see how it held up.",
              es: "**4. Comparación**\n - Comparamos nuestro modelo contra otro modelo para ver cómo se sostenía.",
            },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "My role", es: "Mi rol" },
            text: {
              en: "One of the main developers and data collection people: I did a big part of the labeling and also worked on building and training the model.",
              es: "Uno de los principales desarrolladores y encargados de recolección de datos: hice gran parte del etiquetado y también trabajé en construir y entrenar el modelo.",
            },
          },
          {
            type: "steps",
            items: {
              en: ["Find a dataset", "Filter", "Hand-label", "Train", "Benchmark"],
              es: ["Encontrar un dataset", "Filtrar", "Etiquetar a mano", "Entrenar", "Comparar"],
            },
          },
        ],
      },
      {
        kicker: { en: "Lessons", es: "Lecciones" },
        title: { en: "What Held the Model Back", es: "Qué Limitó al Modelo" },
        blocks: [
          {
            type: "challenges",
            items: [
              {
                problem: {
                  en: "625 tweets was too little. With that few examples, further training didn't push the accuracy very far.",
                  es: "625 tweets era muy poco. Con tan pocos ejemplos, seguir entrenando no mejoraba mucho la precisión.",
                },
                fix: {
                  en: "Next time: a much larger set of tweets to train on.",
                  es: "La próxima vez: un conjunto mucho más grande de tweets para entrenar.",
                },
              },
              {
                problem: {
                  en: "Our data could have been better. Keyword filtering pulls in a lot of noise, and mental-health language is subtle.",
                  es: "Nuestros datos pudieron ser mejores. Filtrar por palabras clave trae mucho ruido, y el lenguaje de salud mental es sutil.",
                },
                fix: {
                  en: "Cleaner, more carefully selected data would likely matter as much as the model itself.",
                  es: "Datos más limpios y mejor seleccionados probablemente importarían tanto como el modelo mismo.",
                },
              },
            ],
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: { en: "A Nice Accuracy, With Room to Grow", es: "Una Buena Precisión, Con Espacio para Crecer" },
        blocks: [
          {
            type: "text",
            text: {
              en: "Even with a small dataset, we got a nice accuracy, somewhere around 70–80%. When we benchmarked it against another model, ours could have been better, but that comparison is exactly what showed us where the data was holding it back.",
              es: "Incluso con un dataset pequeño, logramos una buena precisión, alrededor de 70–80%. Cuando lo comparamos contra otro modelo, el nuestro pudo haber sido mejor, pero esa comparación fue justo lo que nos mostró dónde nos estaban limitando los datos.",
            },
          },
          {
            type: "stats",
            items: [
              { value: "625", label: { en: "Tweets labeled by hand", es: "Tweets etiquetados a mano" } },
              { value: "~70–80%", label: { en: "Model accuracy", es: "Precisión del modelo" } },
              { value: "5", label: { en: "Person team", es: "Personas en el equipo" } },
            ],
          },
        ],
      },
    ],
  }, // SENTIMENT ANALYSIS

  {
    slug: "nds-cognitive-labs-journal-publication",
    category: "professional",
    featured: false,
    heroImage: "/work/magnifier-purple-window.webp",
    heroImageLight: "/work/magnifier-purple-window-light.webp",
    tags: ["React", "Material UI", "Axios", "MongoDB", "IBM Watson"],
    title: { en: "Chatbot Retraining Platform", es: "Plataforma de Reentrenamiento de Chatbots" },
    kindLabel: { en: "Journal Publication", es: "Publicación en Revista" },
    url: "https://rcs.cic.ipn.mx/2023_152_12/Development%20of%20a%20Front-End%20with%20Dynamic%20Searches%20for%20Chatbot%20Retraining%20Using%20ReactJS.pdf",
    years: "2022",
    startYear: 2022,
    pitch: {
      en: "A React front-end with dynamic search for retraining an IBM Watson chatbot, built during my internship at NDS Cognitive Labs and published in a journal.",
      es: "Un front-end en React con búsqueda dinámica para reentrenar un chatbot de IBM Watson, construido durante mi pasantía en NDS Cognitive Labs y publicado en una revista.",
    },
    tldr: {
      problem: {
        en: "Retraining a chatbot means managing hundreds of intents and entities, and finding the right one quickly.",
        es: "Reentrenar un chatbot implica gestionar cientos de intents y entities, y encontrar el correcto rápidamente.",
      },
      built: {
        en: "A ReactJS web app with dynamic search for intents, entities and suggestions, connected to MongoDB and IBM Watson.",
        es: "Una aplicación web en ReactJS con búsqueda dinámica de intents, entities y sugerencias, conectada a MongoDB e IBM Watson.",
      },
      result: {
        en: "Co-authored a journal publication about it in Research in Computing Science (2023).",
        es: "Coautor de una publicación sobre esto en Research in Computing Science (2023).",
      },
    },
    role: { en: "front-end developer + co-author", es: "desarrollador front-end + coautor" },
    timeline: { label: { en: "Aug – Dec 2022", es: "ago – dic 2022" } },
    team: { label: { en: "7 students (2 on front-end)", es: "7 estudiantes (2 en front-end)" } },
    status: { text: { en: "published", es: "publicado" } },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "A Real Internship, a Real Chatbot", es: "Una pasantía real, un chatbot real" },
        blocks: [
          {
            type: "text",
            text: {
              en: "In August 2022, Tec de Monterrey and **NDS Cognitive Labs** (a cognitive computing company in Mexico and the US) opened professional internships to give students real work experience. Each student was matched to an \"experience\" based on their profile, and I landed on **Experience 3: Virtual Assistant Management Platform**, a Natural Language Processing platform.\nThe idea: a chatbot built with **IBM Watson** answers customers' questions. To answer well, it needs to be trained on **intents** (the verbs and actions a user wants to do) and **entities** (the nouns: objects, places, things related to the business). Our job was the platform to manage all of that.",
              es: "En agosto de 2022, el Tec de Monterrey y **NDS Cognitive Labs** (una empresa de cómputo cognitivo en México y EE.UU.) abrieron pasantías profesionales para darle a los estudiantes experiencia laboral real. A cada estudiante se le asignó una \"experiencia\" según su perfil, y a mí me tocó la **Experiencia 3: Plataforma de Gestión de Asistente Virtual**, una plataforma de Procesamiento de Lenguaje Natural.\nLa idea: un chatbot construido con **IBM Watson** responde las preguntas de los clientes. Para responder bien, necesita entrenarse con **intents** (los verbos y acciones que un usuario quiere realizar) y **entities** (los sustantivos: objetos, lugares, cosas relacionadas con el negocio). Nuestro trabajo era la plataforma para gestionar todo eso.",
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Create, edit, view, delete and search intents and entities in one place",
                "Use that data to retrain the IBM Watson chatbot",
                "Make it work from a computer or a phone",
              ],
              es: [
                "Crear, editar, ver, eliminar y buscar intents y entities en un solo lugar",
                "Usar esos datos para reentrenar el chatbot de IBM Watson",
                "Hacer que funcione tanto en computadora como en celular",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Team", es: "Equipo" },
        title: { en: "7 Students, 2 on Front-End", es: "7 estudiantes, 2 en front-end" },
        blocks: [
          {
            type: "text",
            text: {
              en: "Seven students from Tec took part. The work was split into a **back-end team** of 5 (Python, Flask and MongoDB) and a **front-end team** of 2 (ReactJS).\nI was on the front-end team with one teammate. We were picked because of our previous experience with **React**, and since we also knew Python and MongoDB, we got to collaborate with the back-end team too. Before building, the leaders had us take MongoDB's official courses to understand the database behind the platform.",
              es: "Siete estudiantes del Tec participaron. El trabajo se dividió en un **equipo de back-end** de 5 (Python, Flask y MongoDB) y un **equipo de front-end** de 2 (ReactJS).\nYo estuve en el equipo de front-end con un compañero. Nos eligieron por nuestra experiencia previa con **React**, y como también sabíamos Python y MongoDB, también pudimos colaborar con el equipo de back-end. Antes de empezar a construir, los líderes nos hicieron tomar los cursos oficiales de MongoDB para entender la base de datos detrás de la plataforma.",
            },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "My role", es: "Mi rol" },
            text: {
              en: "Front-end developer: building the views for intents, entities and suggestions in React, and connecting them to the back-end's endpoints. Then co-author of the journal article about it.",
              es: "Desarrollador front-end: construyendo las vistas de intents, entities y sugerencias en React, y conectándolas con los endpoints del back-end. Después, coautor del artículo de revista sobre esto.",
            },
          },
        ],
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "Building the Front-End", es: "Construyendo el front-end" },
        blocks: [
          {
            type: "text",
            text: {
              en: "**1. Starting From a Base Platform**\n - We got a base platform with the components already defined, ready to be made functional. We tested it first, simulating how end users would move through it.\n - Our work: the creation, editing, viewing and deletion screens, in ReactJS, using the endpoints the back-end team built to bring in the data.",
              es: "**1. Partiendo de una plataforma base**\n - Nos dieron una plataforma base con los componentes ya definidos, lista para hacerse funcional. Primero la probamos, simulando cómo se moverían por ella los usuarios finales.\n - Nuestro trabajo: las pantallas de creación, edición, visualización y eliminación, en ReactJS, usando los endpoints que construyó el equipo de back-end para traer los datos.",
            },
          },
          {
            type: "text",
            text: {
              en: "**2. Working Like a Real Team**\n - Weekly meetings on Google Meet to show progress and plan the next features, plus weekly logs to keep a record of everything.\n - Our project leader reviewed our work, and we jumped on video calls whenever we needed help.\n - The front-end lived in a **GitLab** repo, and we worked on our own branch for the intents, entities and suggestions views.\n - To move fast, we each took different components so they'd get up and running quickly, and teamed up whenever a problem needed both of us.",
              es: "**2. Trabajando como un equipo real**\n - Reuniones semanales en Google Meet para mostrar avances y planear las siguientes funciones, además de bitácoras semanales para llevar un registro de todo.\n - Nuestro líder de proyecto revisaba nuestro trabajo, y nos conectábamos por videollamada cuando necesitábamos ayuda.\n - El front-end vivía en un repositorio de **GitLab**, y trabajamos en nuestra propia rama para las vistas de intents, entities y sugerencias.\n - Para avanzar rápido, cada uno tomó distintos componentes para tenerlos funcionando pronto, y nos juntábamos cuando un problema necesitaba a los dos.",
            },
          },
          {
            type: "text",
            text: {
              en: "**3. The Dynamic Search Bar**\n - Built a search bar component that ended up in most of the platform's views: intents, entities, suggestions and requests.\n - It calls a **GET** endpoint in **Flask** with **Axios**, stores the list of intents or entities from **MongoDB** in **useState**, and filters it as you type with **useEffect**, using components from **Material UI**.\n - Pagination updates with every search, so only a limited number of results render at a time.\n - In the suggestions view, a dropdown lets you show only intents, only entities, or both.",
              es: "**3. La barra de búsqueda dinámica**\n - Construí un componente de barra de búsqueda que terminó usándose en la mayoría de las vistas de la plataforma: intents, entities, sugerencias y solicitudes.\n - Llama a un endpoint **GET** en **Flask** con **Axios**, guarda la lista de intents o entities de **MongoDB** en **useState**, y la filtra mientras escribes con **useEffect**, usando componentes de **Material UI**.\n - La paginación se actualiza con cada búsqueda, así que solo se renderiza un número limitado de resultados a la vez.\n - En la vista de sugerencias, un menú desplegable permite mostrar solo intents, solo entities, o ambos.",
            },
          },
          {
            type: "steps",
            items: {
              en: ["MongoDB courses", "Base platform", "CRUD screens", "Dynamic search", "Journal article"],
              es: ["Cursos de MongoDB", "Plataforma base", "Pantallas CRUD", "Búsqueda dinámica", "Artículo de revista"],
            },
          },
        ],
      },
      {
        kicker: { en: "Lessons", es: "Lecciones" },
        title: { en: "From Data to a Better Chatbot", es: "De los datos a un mejor chatbot" },
        blocks: [
          {
            type: "callout",
            tone: "win",
            title: { en: "Why the search mattered", es: "Por qué importaba la búsqueda" },
            text: {
              en: "Searching intents and entities by name means you get to the one you need fast, and from there you can do anything with it: edit it, view its details, create new ones or delete it from the database. Less time looking for information, more time actually improving the chatbot.",
              es: "Buscar intents y entities por nombre significa llegar rápido al que necesitas, y desde ahí puedes hacer lo que sea con él: editarlo, ver sus detalles, crear nuevos o eliminarlo de la base de datos. Menos tiempo buscando información, más tiempo mejorando de verdad el chatbot.",
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: { en: "Published in a Journal!", es: "¡Publicado en una revista!" },
        blocks: [
          {
            type: "text",
            text: {
              en: "We built a platform (still in progress when the internship ended) for creating, editing, viewing, linking and deleting intents, entities and suggestions, the data used to retrain the chatbot.\nI co-authored an article about it, **\"Development of a Front-End with Dynamic Searches for Chatbot Retraining Using ReactJS\"**, published in **Research in Computing Science** (vol. 152, no. 12, 2023). [Read the paper](https://rcs.cic.ipn.mx/2023_152_12/Development%20of%20a%20Front-End%20with%20Dynamic%20Searches%20for%20Chatbot%20Retraining%20Using%20ReactJS.pdf).",
              es: "Construimos una plataforma (todavía en progreso cuando terminó la pasantía) para crear, editar, ver, vincular y eliminar intents, entities y sugerencias, los datos usados para reentrenar el chatbot.\nFui coautor de un artículo sobre esto, **\"Development of a Front-End with Dynamic Searches for Chatbot Retraining Using ReactJS\"**, publicado en **Research in Computing Science** (vol. 152, no. 12, 2023). [Lee el artículo](https://rcs.cic.ipn.mx/2023_152_12/Development%20of%20a%20Front-End%20with%20Dynamic%20Searches%20for%20Chatbot%20Retraining%20Using%20ReactJS.pdf).",
            },
          },
          {
            type: "stats",
            items: [
              { value: "336", label: { en: "Intents in the workspace", es: "Intents en el workspace" } },
              { value: "124", label: { en: "Entities in the workspace", es: "Entities en el workspace" } },
              { value: "5", label: { en: "Co-authors", es: "Coautores" } },
              { value: "2023", label: { en: "Published", es: "Publicado" } },
            ],
          },
        ],
      },
    ],
  }, // NDS

  {
    slug: "urban-mobility",
    category: "academic",
    featured: false,
    heroImage: "/work/traffic-light-window.webp",
    heroImageLight: "/work/traffic-light-window-light.webp",
    tags: ["Python", "Mesa", "Unity", "C#", "IBM Cloud"],
    title: { en: "Urban Mobility", es: "Movilidad Urbana" },
    kindLabel: { en: "Multi-Agent Simulation", es: "Simulación Multiagente" },
    years: "2022",
    startYear: 2022,
    pitch: {
      en: "A Unity-based multi-agent simulation of an intersection, with smart traffic lights and autonomous cars looking for parking.",
      es: "Una simulación multiagente en Unity de una intersección, con semáforos inteligentes y autos autónomos buscando dónde estacionarse.",
    },
    tldr: {
      problem: {
        en: "Too many cars in Mexico's cities, and a lot of them just circling around looking for a place to park.",
        es: "Demasiados autos en las ciudades de México, y muchos de ellos solo dando vueltas buscando un lugar para estacionarse.",
      },
      built: {
        en: "A multi-agent model in Python (Mesa) streamed through an IBM Cloud server into a 3D Unity simulation. I took ownership of the project and built most of it.",
        es: "Un modelo multiagente en Python (Mesa) transmitido a través de un servidor en IBM Cloud hacia una simulación 3D en Unity. Tomé la responsabilidad del proyecto y construí la mayor parte.",
      },
      result: {
        en: "Cars and traffic lights that act on their own, and parking lots that only let cars in when there's space.",
        es: "Autos y semáforos que actúan por sí solos, y estacionamientos que solo dejan entrar autos cuando hay espacio.",
      },
    },
    role: { en: "lead developer", es: "desarrollador líder" },
    timeline: { label: { en: "Nov 2021 · 5 weeks", es: "nov 2021 · 5 semanas" } },
    team: { label: { en: "3 people", es: "3 personas" } },
    status: { text: { en: "completed", es: "completado" } },
    sections: [
      {
        kicker: { en: "Needs (Why)", es: "Necesidad (Por qué)" },
        title: { en: "Too Many Cars, Not Enough Parking", es: "Demasiados autos, poco estacionamiento" },
        aside: {
          type: "figure",
          src: "/work/urban-mobility-unity-city.webp",
          side: "right",
          caption: {
            en: "The city we built: a top-down view of the intersection, and the 3D scene with its two parking garages.",
            es: "La ciudad que construimos: una vista aérea de la intersección, y la escena 3D con sus dos estacionamientos.",
          },
          alt: { en: "Top-down and 3D views of the Unity city intersection with parks, trees and parking garages" },
        },
        blocks: [
          {
            type: "text",
            text: {
              en: "A fun, smaller project from my undergrad at **Tec de Monterrey**: a 5-week block where we got our first real look at AI, agents and simulations.\nThe challenge was **urban mobility**: the ability to get from one place to another, which is key to a city's economy, social development and its people's quality of life. For a long time, owning a car was seen as a sign of progress. That isn't true anymore. The growth and overuse of cars has huge economic, environmental and social costs in Mexico: more traffic, more accidents, more smog. In Mexico City alone, the kilometers driven by cars tripled from 103 million in 1990 to 339 million in 2010.",
              es: "Un proyecto divertido y más pequeño de mi licenciatura en el **Tec de Monterrey**: un bloque de 5 semanas donde tuvimos nuestro primer vistazo real a la IA, los agentes y las simulaciones.\nEl reto era la **movilidad urbana**: la capacidad de ir de un lugar a otro, algo clave para la economía de una ciudad, su desarrollo social y la calidad de vida de su gente. Durante mucho tiempo, tener auto se vio como una señal de progreso. Eso ya no es cierto. El crecimiento y el abuso del automóvil tiene costos económicos, ambientales y sociales enormes en México: más tráfico, más accidentes, más smog. Solo en la Ciudad de México, los kilómetros recorridos en auto se triplicaron de 103 millones en 1990 a 339 millones en 2010.",
            },
          },
          {
            type: "beforeAfter",
            goal: {
              en: [
                "Reduce traffic by controlling and assigning the available parking spots in an area of the city",
                "Stop cars from driving in circles looking for a place to park",
                "Show it as a graphic simulation of a multi-agent system",
              ],
              es: [
                "Reducir el tráfico controlando y asignando los lugares de estacionamiento disponibles en una zona de la ciudad",
                "Evitar que los autos circulen en círculos buscando dónde estacionarse",
                "Mostrarlo como una simulación gráfica de un sistema multiagente",
              ],
            },
          },
        ],
      },
      {
        kicker: { en: "Idea", es: "Idea" },
        title: { en: "Agents vs. Environment", es: "Agentes vs. entorno" },
        blocks: [
          {
            type: "text",
            text: {
              en: "We modeled the city with **5 elements**. Two of them are **agents**: they're autonomous and make their own decisions. The other three are part of the **environment** that the agents move through.\nCars and traffic lights don't depend on each other, but the traffic lights' signals change how the cars behave.",
              es: "Modelamos la ciudad con **5 elementos**. Dos de ellos son **agentes**: son autónomos y toman sus propias decisiones. Los otros tres forman parte del **entorno** por el que se mueven los agentes.\nLos autos y los semáforos no dependen uno del otro, pero las señales de los semáforos cambian cómo se comportan los autos.",
            },
          },
          {
            type: "bullets",
            title: { en: "Agents", es: "Agentes" },
            style: "check",
            items: {
              en: [
                "**Cars** check their surroundings to decide where to go, and look for a nearby parking lot with space",
                "**Traffic lights** watch the movement and activity at the intersection and cycle on their own",
              ],
              es: [
                "Los **autos** revisan su entorno para decidir hacia dónde ir, y buscan un estacionamiento cercano con espacio",
                "Los **semáforos** observan el movimiento y la actividad en la intersección y cambian de ciclo por sí solos",
              ],
            },
          },
          {
            type: "bullets",
            title: { en: "Environment", es: "Entorno" },
            style: "dot",
            items: {
              en: [
                "**Roads**, each with the directions you can drive in",
                "**Walls** that block the way",
                "**Parking lots** that check their capacity before letting a car in",
              ],
              es: [
                "**Calles**, cada una con las direcciones en las que se puede circular",
                "**Paredes** que bloquean el paso",
                "**Estacionamientos** que revisan su capacidad antes de dejar entrar a un auto",
              ],
            },
          },
        ],
        aside: {
          type: "figure",
          src: "/work/urban-mobility-code.webp",
          side: "right",
          caption: {
            en: "The environment in code: roads with their directions, walls, and parking lots that track their own capacity.",
            es: "El entorno en código: calles con sus direcciones, paredes, y estacionamientos que llevan el registro de su propia capacidad.",
          },
          alt: { en: "Python code defining Road, Wall and ParkingLot agent classes with Mesa" },
        },
      },
      {
        kicker: { en: "Process (How)", es: "Proceso (Cómo)" },
        title: { en: "From a 2D Grid to a 3D City", es: "De una cuadrícula 2D a una ciudad 3D" },
        blocks: [
          {
            type: "text",
            text: {
              en: "**1. Planning**\n - Started with a class diagram and an interaction-protocol diagram to map out how cars, traffic lights, roads, walls and parking lots talk to each other.\n - Managed the project's tasks with **Jira** boards and a **Gantt** chart to keep the 5 weeks on track.",
              es: "**1. Planeación**\n - Empezamos con un diagrama de clases y un diagrama de protocolo de interacción para mapear cómo se comunican autos, semáforos, calles, paredes y estacionamientos.\n - Gestionamos las tareas del proyecto con tableros de **Jira** y un diagrama de **Gantt** para mantener en orden las 5 semanas.",
            },
          },
          {
            type: "figure",
            src: "/work/urban-mobility-plan.webp",
            caption: {
              en: "The plan: 13 tasks across November 2021, from the first diagrams to the final presentation.",
              es: "El plan: 13 tareas a lo largo de noviembre de 2021, desde los primeros diagramas hasta la presentación final.",
            },
            alt: { en: "Gantt chart of the project's tasks and their status across November 2021" },
          },
          {
            type: "text",
            text: {
              en: "**2. The Model in Python + Mesa**\n - We imported the **Mesa** package to build the agent simulation. It gives you a grid to place and move every agent and environment element on. We picked it because it's simple to use and it's what we were used to from class.\n - My teammates wrote the Python side. Before going 3D, we ran everything as a 2D grid: blue circles for cars, red/green for traffic lights, black walls, white roads, and orange or purple parking lots depending on whether they had space left.",
              es: "**2. El modelo en Python + Mesa**\n - Importamos el paquete **Mesa** para construir la simulación de agentes. Te da una cuadrícula donde colocar y mover cada agente y elemento del entorno. Lo elegimos porque es sencillo de usar y era lo que ya conocíamos de clase.\n - Mis compañeros escribieron la parte en Python. Antes de pasar a 3D, corrimos todo como una cuadrícula 2D: círculos azules para los autos, rojo/verde para los semáforos, paredes negras, calles blancas, y estacionamientos naranjas o morados según tuvieran espacio disponible o no.",
            },
          },
          {
            type: "figure",
            src: "/work/urban-mobility-mesa-grid.webp",
            size: "small",
            caption: {
              en: "The 2D Mesa version: cars (blue) waiting at a traffic light, with two parking lots (orange) that still have space.",
              es: "La versión 2D en Mesa: autos (azul) esperando en un semáforo, con dos estacionamientos (naranja) que todavía tienen espacio.",
            },
            alt: { en: "Mesa grid simulation with black walls, a white crossroads, blue car agents, traffic lights and orange parking lots" },
          },
          {
            type: "text",
            text: {
              en: "**3. A Server on IBM Cloud**\n - Deployed the Python model as a **Cloud Foundry** app on **IBM Cloud**. Every step, it sends the cars' new positions as JSON.\n - I worked on the API calls that connect Unity to that server.",
              es: "**3. Un servidor en IBM Cloud**\n - Desplegamos el modelo de Python como una app de **Cloud Foundry** en **IBM Cloud**. En cada paso, envía las nuevas posiciones de los autos como JSON.\n - Yo trabajé en las llamadas a la API que conectan Unity con ese servidor.",
            },
          },
          {
            type: "text",
            text: {
              en: "**4. The 3D City in Unity**\n - **Unity** receives those coordinates and moves the cars through a 3D intersection. We chose it because, with animations, it takes the simulation to another level of realism and shows the cars parking much better.\n - I designed the environment, mixing downloaded assets with models made in ProBuilder, plus lighting and textures for realism.\n - I also wrote the function that creates all the agents in the scene, and set up the whole Unity project.",
              es: "**4. La ciudad 3D en Unity**\n - **Unity** recibe esas coordenadas y mueve los autos por una intersección 3D. Lo elegimos porque, con animaciones, lleva la simulación a otro nivel de realismo y muestra mucho mejor a los autos estacionándose.\n - Yo diseñé el entorno, combinando assets descargados con modelos hechos en ProBuilder, además de iluminación y texturas para darle realismo.\n - También escribí la función que crea a todos los agentes en la escena, y configuré todo el proyecto de Unity.",
            },
          },
          {
            type: "figure",
            src: "/work/urban-mobility-unity-editor.webp",
            size: "medium",
            caption: {
              en: "The scene in the Unity editor: the intersection, two parking garages, and the cars waiting to spawn.",
              es: "La escena en el editor de Unity: la intersección, dos estacionamientos, y los autos esperando a aparecer.",
            },
            alt: { en: "Unity editor showing the 3D intersection scene and its hierarchy of roads, parking garages and cars" },
          },
          {
            type: "callout",
            tone: "note",
            title: { en: "My role", es: "Mi rol" },
            text: {
              en: "Lead developer. I took ownership of the whole project and honestly did most of it: the environment design, the function that creates all the agents, the whole Unity project, and the API calls with IBM Cloud. The only part I didn't touch was the Python model, which my teammates handled.",
              es: "Desarrollador líder. Tomé la responsabilidad de todo el proyecto y honestamente hice la mayor parte: el diseño del entorno, la función que crea a todos los agentes, todo el proyecto de Unity, y las llamadas a la API con IBM Cloud. La única parte que no toqué fue el modelo en Python, que llevaron mis compañeros.",
            },
          },
          {
            type: "steps",
            items: {
              en: ["Diagrams & plan", "Mesa model", "IBM Cloud server", "Unity simulation"],
              es: ["Diagramas y plan", "Modelo en Mesa", "Servidor en IBM Cloud", "Simulación en Unity"],
            },
          },
        ],
      },
      {
        kicker: { en: "Lessons", es: "Lecciones" },
        title: { en: "What I'd Do Differently", es: "Qué haría diferente" },
        blocks: [
          {
            type: "challenges",
            items: [
              {
                problem: {
                  en: "Cars pick a random direction at intersections, and the whole simulation is controlled only from Mesa.",
                  es: "Los autos eligen una dirección al azar en las intersecciones, y toda la simulación se controla solo desde Mesa.",
                },
                fix: {
                  en: "A node/graph-based version would give much better movement and make room for real route optimization, and it would be more efficient in both memory and run time.",
                  es: "Una versión basada en nodos/grafos daría un movimiento mucho mejor y dejaría espacio para una optimización de rutas real, además de ser más eficiente tanto en memoria como en tiempo de ejecución.",
                },
              },
            ],
          },
          {
            type: "callout",
            tone: "win",
            title: { en: "What I learned", es: "Lo que aprendí" },
            text: {
              en: "How agents interact with their environment, how to deploy a simulation's logic to a server and show it in a graphic environment, and the basics of optimization algorithms. I was hoping to go deeper, but 5 weeks only covers the fundamentals, and it got me interested in the area.",
              es: "Cómo interactúan los agentes con su entorno, cómo desplegar la lógica de una simulación en un servidor y mostrarla en un entorno gráfico, y lo básico de los algoritmos de optimización. Esperaba profundizar más, pero 5 semanas solo alcanzan para lo fundamental, y me dejó con ganas de seguir explorando el área.",
            },
          },
        ],
      },
      {
        kicker: { en: "outcome", es: "resultado" },
        title: { en: "A Little City That Runs Itself", es: "Una pequeña ciudad que funciona sola" },
        blocks: [
          {
            type: "text",
            text: {
              en: "The simulation turned out the way we wanted: cars drive and look for parking on their own, traffic lights manage the intersection, and parking lots only let cars in when there's space. You can also change the streets and add more elements, and it keeps working. A small project, but a fun mix of my gaming and AI interests.",
              es: "La simulación quedó como queríamos: los autos circulan y buscan estacionamiento por su cuenta, los semáforos gestionan la intersección, y los estacionamientos solo dejan entrar autos cuando hay espacio. También se pueden cambiar las calles y agregar más elementos, y sigue funcionando. Un proyecto pequeño, pero una mezcla divertida de mi interés por los videojuegos y la IA.",
            },
          },
          {
            type: "figure",
            src: "/work/urban-mobility-cars.webp",
            caption: {
              en: "The final simulation: cars driving through the intersection toward the parking garages.",
              es: "La simulación final: autos circulando por la intersección hacia los estacionamientos.",
            },
            alt: { en: "3D Unity simulation with blue and yellow cars driving through a city intersection" },
          },
          {
            type: "stats",
            items: [
              { value: "2", label: { en: "Types of agents", es: "Tipos de agentes" } },
              { value: "5", label: { en: "Elements in the city", es: "Elementos en la ciudad" } },
              { value: "5", label: { en: "Weeks", es: "Semanas" } },
              { value: "3", label: { en: "Person team", es: "Personas en el equipo" } },
            ],
          },
        ],
      },
    ],
  }, // URBAN MOB

];

export const PROJECTS: Project[] = ALL_PROJECTS.filter((p) => !p.hidden);
