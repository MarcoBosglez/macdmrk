// Shape-aware layout for the illustrations gallery: every piece gets a
// cell shape (square, wide 2x1, tall 1x2, or a big 2x2 feature tile)
// for a grid of `cols` square cells, chosen so the grid closes without
// holes and no piece is cropped more than it has to be.
//
// The grid itself is CSS (grid-auto-flow: dense). This file decides the
// spans and checks them by simulating dense placement exactly as the
// browser does it, so "no holes" is verified rather than assumed.

export type Shape = "square" | "wide" | "tall" | "big";

export type Span = { c: number; r: number };

export const SPAN: Record<Shape, Span> = {
  square: { c: 1, r: 1 },
  wide: { c: 2, r: 1 },
  tall: { c: 1, r: 2 },
  big: { c: 2, r: 2 },
};

// Width / height of each cell shape, for a column about 300px wide with
// the 20px gap (what the gallery has at 1280–1440px). Used only to
// compare how much of an image each shape would crop.
const CELL_RATIO: Record<Shape, number> = {
  square: 1,
  big: 1,
  wide: 2.066,
  tall: 0.484,
};

// Share of the image hidden by object-fit: cover in a cell of `cell`
// ratio (0 = nothing cropped).
export function cropOf(imageRatio: number, shape: Shape): number {
  const cell = CELL_RATIO[shape];
  return 1 - Math.min(cell / imageRatio, imageRatio / cell);
}

// Start from the aspect-ratio rule (wide above 1.3, tall below 0.85),
// then switch to square when that crops clearly less: a 0.8 portrait
// loses ~40% as a 1x2 tile but only ~20% as a square.
function baseShape(ratio: number): Shape {
  const ruled: Shape = ratio > 1.3 ? "wide" : ratio < 0.85 ? "tall" : "square";
  if (ruled === "square") return ruled;
  return cropOf(ratio, "square") + 0.05 < cropOf(ratio, ruled) ? "square" : ruled;
}

// CSS grid dense auto-placement: each item goes in the first slot, in
// row-major order from the top, where it fits. Returns the number of
// empty cells above the bottom edge of the packed grid.
export function holesFor(spans: Span[], cols: number): number {
  const filled: boolean[][] = [];
  const isFree = (row: number, col: number) => !filled[row]?.[col];
  let bottom = 0;
  let used = 0;

  for (const raw of spans) {
    const span = { c: Math.min(raw.c, cols), r: raw.r };
    for (let row = 0; ; row++) {
      let placed = false;
      for (let col = 0; col + span.c <= cols; col++) {
        let fits = true;
        for (let dr = 0; dr < span.r && fits; dr++)
          for (let dc = 0; dc < span.c && fits; dc++) if (!isFree(row + dr, col + dc)) fits = false;
        if (!fits) continue;
        for (let dr = 0; dr < span.r; dr++) {
          filled[row + dr] ??= [];
          for (let dc = 0; dc < span.c; dc++) filled[row + dr][col + dc] = true;
        }
        bottom = Math.max(bottom, row + span.r);
        used += span.c * span.r;
        placed = true;
        break;
      }
      if (placed) break;
    }
  }
  return bottom * cols - used;
}

// Most a piece may be cropped when its shape is changed only to close a
// hole. Past this the hole is the lesser evil.
const MAX_FIX_CROP = 0.36;

export function layoutShapes(ratios: number[], cols: number): Shape[] {
  const base = ratios.map(baseShape);
  const holes = (shapes: Shape[]) => holesFor(shapes.map((s) => SPAN[s]), cols);

  // Big feature tiles: the first square, then the square in the middle
  // of the list. Tried as 1, then 2, then 0 tiles; none below 4 pieces.
  const withBig = (shapes: Shape[], count: number): Shape[] => {
    const squares = shapes.flatMap((s, i) => (s === "square" ? [i] : []));
    const picks = [squares[0], squares[Math.floor(squares.length / 2)]];
    const out = [...shapes];
    for (const i of [...new Set(picks)].slice(0, count)) if (i !== undefined) out[i] = "big";
    return out;
  };
  const bigCounts = ratios.length >= 4 ? [1, 2, 0] : [0];

  for (const count of bigCounts) {
    const shapes = withBig(base, count);
    if (holes(shapes) === 0) return shapes;
  }

  // Still a hole: try changing one piece's shape (or two), cheapest
  // added crop first, e.g. a near-square piece going wide to fill a row.
  type Change = { i: number; to: Shape; cost: number };
  const changes: Change[] = [];
  base.forEach((shape, i) => {
    for (const to of ["square", "wide", "tall"] as Shape[]) {
      if (to === shape) continue;
      const crop = cropOf(ratios[i], to);
      if (crop > MAX_FIX_CROP) continue;
      changes.push({ i, to, cost: crop - cropOf(ratios[i], shape) });
    }
  });
  changes.sort((a, b) => a.cost - b.cost);

  const apply = (list: Change[]) => {
    const out = [...base];
    for (const { i, to } of list) out[i] = to;
    return out;
  };
  const candidates: Change[][] = [
    ...changes.map((c) => [c]),
    ...changes.flatMap((a, ai) => changes.slice(ai + 1).filter((b) => b.i !== a.i).map((b) => [a, b])),
  ].sort((x, y) => x.reduce((s, c) => s + c.cost, 0) - y.reduce((s, c) => s + c.cost, 0));

  for (const list of candidates) {
    for (const count of bigCounts) {
      const shapes = withBig(apply(list), count);
      if (holes(shapes) === 0) return shapes;
    }
  }

  return withBig(base, bigCounts[0]);
}
