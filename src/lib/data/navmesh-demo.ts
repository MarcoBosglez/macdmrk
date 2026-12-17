// Every label of the navmesh demo slide. The demo itself
// (public/demos/navmesh/index.html) runs the triangulation, A* and the
// funnel and only reports numbers, so what the visitor reads lives here,
// in both languages. The order of `steps`, `maps` and `hills` has to
// match STEPS, MAPS and HILLS in that file; its own page keeps an English
// copy of these texts.

import type { Copy } from "@/lib/data/projects";

type Swatch = "wall" | "outer" | "hole" | "bridge" | "tri" | "thin" | "mid" | "path" | "hot" | "high" | "flat";

export const NAVMESH_STEPS: { name: Copy; text: Copy; legend: Swatch[] }[] = [
  {
    name: { en: "Outline", es: "Contorno" },
    text: {
      en: "Every border between floor and wall is traced into closed loops. The outer border is orange, and a wall standing in the middle of the floor leaves a pink hole.",
      es: "Cada borde entre piso y muro se traza en contornos cerrados. El borde exterior es naranja, y un muro en medio del piso deja un hueco rosa.",
    },
    legend: ["outer", "hole"],
  },
  {
    name: { en: "Bridges", es: "Puentes" },
    text: {
      en: "Ear clipping needs a single loop, so every hole is joined to the outer border with a zero-width cut. The cut is not a wall: agents can walk across it.",
      es: "El ear clipping necesita un solo contorno, así que cada hueco se une al borde exterior con un corte de ancho cero. El corte no es un muro: los agentes pueden cruzarlo.",
    },
    legend: ["outer", "bridge"],
  },
  {
    name: { en: "Ear clipping", es: "Ear clipping" },
    text: {
      en: "Three corners in a row are cut off as a triangle when nothing but floor is inside. It repeats until only triangles are left. The thin ones are shaded pink.",
      es: "Tres esquinas seguidas se recortan como un triángulo cuando adentro solo hay piso. Se repite hasta que solo quedan triángulos. Los delgados se ven en rosa.",
    },
    legend: ["tri", "thin"],
  },
  {
    name: { en: "Delaunay flips", es: "Flips de Delaunay" },
    text: {
      en: "Two triangles that share an edge swap their diagonal when that gives fatter triangles. The walls never move, and the number of triangles stays the same.",
      es: "Dos triángulos que comparten una arista cambian su diagonal cuando eso da triángulos más anchos. Los muros nunca se mueven, y la cantidad de triángulos no cambia.",
    },
    legend: ["tri", "thin"],
  },
  {
    name: { en: "Path", es: "Ruta" },
    text: {
      en: "A* searches the portals, the edges that two triangles share, so its path runs through their midpoints. The funnel pulls it tight, and the path only bends at wall corners.",
      es: "A* busca entre los portales, las aristas que comparten dos triángulos, así que su ruta pasa por los puntos medios. El embudo la tensa, y la ruta solo dobla en las esquinas de los muros.",
    },
    legend: ["mid", "path", "hot"],
  },
];

export const NAVMESH_MAPS: Copy[] = [
  { en: "Pillars", es: "Pilares" },
  { en: "Hill route", es: "Ruta con colina" },
  { en: "Rooms", es: "Cuartos" },
  { en: "Scatter", es: "Dispersos" },
  { en: "Diagonals", es: "Diagonales" },
  { en: "Maze", es: "Laberinto" },
];

export const NAVMESH_HILLS: Copy[] = [
  { en: "Off", es: "Sin" },
  { en: "Rolling", es: "Suaves" },
  { en: "Rough", es: "Abruptas" },
];

export const NAVMESH_LEGEND: Record<Swatch, Copy> = {
  wall: { en: "wall", es: "muro" },
  outer: { en: "outline", es: "contorno" },
  hole: { en: "hole", es: "hueco" },
  bridge: { en: "bridge", es: "puente" },
  tri: { en: "triangle", es: "triángulo" },
  thin: { en: "angle under 15°", es: "ángulo menor a 15°" },
  mid: { en: "through midpoints", es: "por puntos medios" },
  path: { en: "after the funnel", es: "después del embudo" },
  hot: { en: "triangles crossed", es: "triángulos cruzados" },
  high: { en: "higher ground", es: "terreno alto" },
  flat: { en: "ignoring the hills", es: "sin contar colinas" },
};

export const NAVMESH_LABELS = {
  steps: { en: "Build step", es: "Paso de la construcción" },
  play: { en: "Play the build", es: "Ver la construcción" },
  stop: { en: "Stop", es: "Detener" },
  walk: { en: "Walk the path", es: "Recorrer la ruta" },
  reset: { en: "Reset map", es: "Reiniciar mapa" },
  map: { en: "Map", es: "Mapa" },
  hills: { en: "Hills", es: "Colinas" },
  climb: { en: "A* counts the hills", es: "A* cuenta las colinas" },
  hint: { en: "drag S or G · click to draw walls", es: "arrastra S o G · haz clic para dibujar muros" },
  triangles: { en: "Triangles", es: "Triángulos" },
  portals: { en: "Portals", es: "Portales" },
  midpoint: { en: "Midpoint path", es: "Ruta por puntos medios" },
  funnel: { en: "Funnel path", es: "Ruta del embudo" },
  cells: { en: "cells", es: "celdas" },
  lostName: { en: "No path", es: "Sin ruta" },
  lostText: {
    en: "The walls separate the start from the goal, so A* runs out of portals to search. Erase a wall or move S or G to connect them.",
    es: "Los muros separan el inicio de la meta, así que A* se queda sin portales que buscar. Borra un muro o mueve S o G para conectarlos.",
  },
  hillsMeasured: {
    en: "Path lengths are the distance walked over the hills.",
    es: "La longitud de las rutas es la distancia caminada sobre las colinas.",
  },
  hillsSame: {
    en: "For this start and goal, counting the hills gives the same route as ignoring them.",
    es: "Para este inicio y meta, contar las colinas da la misma ruta que ignorarlas.",
  },
  // {map} and {walk} become "2.5% longer" / "5.2% shorter".
  hillsDetour: {
    en: "Compared with the route that ignores the hills, this one is {map} on the map and {walk} to walk.",
    es: "Comparada con la ruta que ignora las colinas, esta es {map} en el mapa y {walk} al caminarla.",
  },
  longer: { en: "{n}% longer", es: "{n}% más larga" },
  shorter: { en: "{n}% shorter", es: "{n}% más corta" },
} satisfies Record<string, Copy>;
