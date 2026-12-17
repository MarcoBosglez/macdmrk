"use client";

// The navmesh demo, laid out as a slide. The map is the real demo
// (public/demos/navmesh/index.html) in a frame, showing only its canvas.
// It runs everything: the triangulation, A*, the funnel, the hills,
// drawing walls and dragging S and G. After every change it reports where
// it stands ("navmesh:state"), and the buttons here send it commands.

import { Fragment, useCallback, useState } from "react";
import { useSound } from "@/components/providers/sound-provider";
import { pick } from "@/lib/case-study";
import type { Locale } from "@/lib/i18n/dictionaries";
import type { Copy } from "@/lib/data/projects";
import { NAVMESH_HILLS, NAVMESH_LABELS, NAVMESH_LEGEND, NAVMESH_MAPS, NAVMESH_STEPS } from "@/lib/data/navmesh-demo";
import { RichText } from "@/components/work/rich-text";
import { Tabs } from "./tabs";
import { useDemoFrame } from "./use-demo-frame";
import s from "./case-study.module.css";

type DemoState = {
  step: number;
  map: number;
  hills: number;
  climb: boolean;
  playing: boolean;
  /** The walls separate S from G. */
  lost: boolean;
  canWalk: boolean;
  triangles: number | null;
  portals: number | null;
  midpoint: number | null;
  funnel: number | null;
  /** The route that ignores the hills is on the map too. */
  flat: boolean;
  /** How much longer (+) or shorter (-) this route is than that one, in %. */
  detour: { map: number; walk: number } | null;
};

type Swatch = keyof typeof NAVMESH_LEGEND;
const LINES: Partial<Record<Swatch, "line" | "dash">> = {
  outer: "line",
  hole: "line",
  bridge: "dash",
  mid: "dash",
  path: "line",
  flat: "line",
};
const PATH_STEP = NAVMESH_STEPS.length - 1;

export function DemoSlide({
  src,
  frameTitle,
  heading,
  body,
  locale,
}: {
  src: string;
  frameTitle: string;
  heading: React.ReactNode;
  body: string;
  locale: Locale;
}) {
  const { playClick } = useSound();
  const [state, setState] = useState<DemoState | null>(null);
  const onMessage = useCallback((data: { type: string }) => {
    if (data.type === "navmesh:state") setState(data as { type: string } & DemoState);
  }, []);
  const { frameRef, mounted, send, frameSrc } = useDemoFrame(src, "navmesh", onMessage);

  const L = (c: Copy) => pick(c, locale);
  const ready = state !== null;
  const step = state?.step ?? PATH_STEP;
  const hills = state?.hills ?? 0;
  const run = (cmd: string, value?: number | boolean) => send({ do: cmd, value });

  const count = (n: number | null | undefined) => (n == null ? "–" : n.toLocaleString("en"));
  const cells = (n: number | null | undefined) => (n == null ? "–" : `${n.toFixed(1)} ${L(NAVMESH_LABELS.cells)}`);
  const compare = (n: number) =>
    L(n > 0 ? NAVMESH_LABELS.longer : NAVMESH_LABELS.shorter).replace("{n}", Math.abs(n).toFixed(1));

  let hillNote = "";
  if (hills) {
    hillNote = L(NAVMESH_LABELS.hillsMeasured);
    if (state?.detour) {
      hillNote = L(NAVMESH_LABELS.hillsDetour)
        .replace("{map}", compare(state.detour.map))
        .replace("{walk}", compare(state.detour.walk));
    } else if (state?.canWalk && state.climb) hillNote = L(NAVMESH_LABELS.hillsSame);
  }

  // Same rules as legend() in the demo.
  const legend: Swatch[] = ["wall", ...NAVMESH_STEPS[step].legend.filter((k) => k !== "hot" || !hills)];
  if (hills) legend.push("high");
  if (state?.flat) legend.push("flat");

  return (
    <div className={`${s.two} ${s.top} ${s.wideRight} ${s.demo}`}>
      <div>
        {heading}
        <RichText className={s.body} text={body} />
        <div className={s.info}>
          <div aria-live="polite">
            <h3>{L(state?.lost ? NAVMESH_LABELS.lostName : NAVMESH_STEPS[step].name)}</h3>
            <p>{L(state?.lost ? NAVMESH_LABELS.lostText : NAVMESH_STEPS[step].text)}</p>
          </div>
          <dl>
            <div>
              <dt>{L(NAVMESH_LABELS.triangles)}</dt>
              <dd>{count(state?.triangles)}</dd>
            </div>
            <div>
              <dt>{L(NAVMESH_LABELS.portals)}</dt>
              <dd>{count(state?.portals)}</dd>
            </div>
            <div>
              <dt>{L(NAVMESH_LABELS.midpoint)}</dt>
              <dd>{cells(state?.midpoint)}</dd>
            </div>
            <div>
              <dt>{L(NAVMESH_LABELS.funnel)}</dt>
              <dd className={s.hot}>{cells(state?.funnel)}</dd>
            </div>
          </dl>
          {hillNote ? <p className={s.infoNote}>{hillNote}</p> : null}
        </div>
      </div>

      <div className={s.column}>
        <Tabs
          label={L(NAVMESH_LABELS.steps)}
          items={NAVMESH_STEPS.map((x, i) => (
            <Fragment key={i}>
              <i>{i + 1}</i>
              {L(x.name)}
            </Fragment>
          ))}
          value={step}
          onChange={(i) => run("step", i)}
          disabled={!ready}
        />
        <div className={s.stage}>
          <div className={s.map}>
            {mounted ? <iframe ref={frameRef} src={frameSrc} title={frameTitle} loading="lazy" scrolling="no" /> : null}
          </div>

          <div className={s.controls}>
            <div className={s.buttons}>
              <button
                type="button"
                className={`${s.btn} ${s.primary}`}
                disabled={!ready}
                onClick={() => {
                  playClick("toggle");
                  run("play");
                }}
              >
                {L(state?.playing ? NAVMESH_LABELS.stop : NAVMESH_LABELS.play)}
              </button>
              <button
                type="button"
                className={s.btn}
                disabled={!state?.canWalk}
                onClick={() => {
                  playClick("toggle");
                  run("walk");
                }}
              >
                {L(NAVMESH_LABELS.walk)}
              </button>
              <button
                type="button"
                className={s.btn}
                disabled={!ready}
                onClick={() => {
                  playClick("toggle");
                  run("reset");
                }}
              >
                {L(NAVMESH_LABELS.reset)}
              </button>
            </div>
            <div>
              <div className={s.k}>{L(NAVMESH_LABELS.map)}</div>
              <Tabs
                label={L(NAVMESH_LABELS.map)}
                items={NAVMESH_MAPS.map(L)}
                value={state?.map ?? 0}
                onChange={(i) => run("map", i)}
                disabled={!ready}
                className={s.options}
                buttonClassName={s.option}
              />
            </div>
            <div>
              <div className={s.k}>{L(NAVMESH_LABELS.hills)}</div>
              <Tabs
                label={L(NAVMESH_LABELS.hills)}
                items={NAVMESH_HILLS.map(L)}
                value={hills}
                onChange={(i) => run("hills", i)}
                disabled={!ready}
                className={s.options}
                buttonClassName={s.option}
              />
              <label className={s.toggle}>
                <input
                  type="checkbox"
                  checked={state?.climb ?? true}
                  disabled={!hills}
                  onChange={(e) => {
                    playClick("toggle");
                    run("climb", e.target.checked);
                  }}
                />
                {L(NAVMESH_LABELS.climb)}
              </label>
            </div>
            <p className={s.hint}>{L(NAVMESH_LABELS.hint)}</p>
          </div>

          <div className={s.legend}>
            {legend.map((k) => (
              <span key={k}>
                <i data-kind={LINES[k]} style={{ "--c": `var(--d-${k === "bridge" ? "hole" : k})` } as React.CSSProperties} />
                {L(NAVMESH_LEGEND[k])}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
