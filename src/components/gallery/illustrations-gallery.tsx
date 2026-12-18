"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useSound } from "@/components/providers/sound-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { ViewPane } from "@/components/chrome/view-pane";
import { SectionLabel } from "@/components/chrome/section-label";
import { Button } from "@/components/ui";
import { LINKS } from "@/lib/data/links";
import { SPAN, layoutShapes } from "@/lib/gallery-layout";
import type { Illustration } from "@/lib/data/illustrations";
import s from "./illustrations.module.css";

// Known categories in menu order; anything else in the data follows,
// alphabetically.
const CATEGORY_ORDER = ["portrait", "painting", "concept", "oc"];

// Keep ?type= and ?piece= in the address bar so a filtered view or a
// single piece can be shared. replaceState: filtering shouldn't pile up
// history entries.
function writeParam(key: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

export function IllustrationsGallery({
  illustrations,
  showCaptions = false,
}: {
  illustrations: Illustration[];
  showCaptions?: boolean;
}) {
  const { playClick } = useSound();
  const { t } = useLocale();
  const [type, setType] = useState("all");
  const [pieceSlug, setPieceSlug] = useState<string | null>(null);
  const tileRefs = useRef(new Map<string, HTMLButtonElement>());

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ill of illustrations) counts.set(ill.medium, (counts.get(ill.medium) ?? 0) + 1);
    const rank = (c: string) => {
      const i = CATEGORY_ORDER.indexOf(c);
      return i === -1 ? CATEGORY_ORDER.length : i;
    };
    return [...counts.entries()]
      .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
      .map(([id, count]) => ({ id, count }));
  }, [illustrations]);

  // Read ?type= and ?piece= once on load. A linked piece outside the
  // linked filter falls back to "all" so it can still be shown.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wantType = params.get("type");
    const wantPiece = params.get("piece");
    const piece = illustrations.find((i) => i.slug === wantPiece);
    let nextType = wantType && categories.some((c) => c.id === wantType) ? wantType : "all";
    if (piece && nextType !== "all" && piece.medium !== nextType) nextType = "all";
    setType(nextType);
    if (piece) setPieceSlug(piece.slug);
  }, [illustrations, categories]);

  // Light mode fades the background grid on this page (see globals.css).
  useEffect(() => {
    document.documentElement.classList.add("page-illustrations");
    return () => document.documentElement.classList.remove("page-illustrations");
  }, []);

  const shown = useMemo(
    () => (type === "all" ? illustrations : illustrations.filter((i) => i.medium === type)),
    [illustrations, type]
  );

  const shapes = useMemo(() => {
    const ratios = shown.map((i) => i.width / i.height);
    return { three: layoutShapes(ratios, 3), two: layoutShapes(ratios, 2) };
  }, [shown]);

  const label = (id: string) => (id === "all" ? t.gallery.filterAll : (t.gallery.categories[id] ?? id));

  function pickType(id: string) {
    playClick("nav");
    setType(id);
    writeParam("type", id === "all" ? null : id);
  }

  function openPiece(slug: string) {
    playClick("open");
    setPieceSlug(slug);
    writeParam("piece", slug);
  }

  const closePiece = useCallback(() => {
    playClick("close");
    const slug = pieceSlug;
    setPieceSlug(null);
    writeParam("piece", null);
    if (slug) requestAnimationFrame(() => tileRefs.current.get(slug)?.focus());
  }, [pieceSlug, playClick]);

  const stepPiece = useCallback(
    (dir: 1 | -1) => {
      const i = shown.findIndex((p) => p.slug === pieceSlug);
      if (i === -1 || shown.length < 2) return;
      const next = shown[(i + dir + shown.length) % shown.length];
      playClick("nav");
      setPieceSlug(next.slug);
      writeParam("piece", next.slug);
    },
    [shown, pieceSlug, playClick]
  );

  const pieceIndex = shown.findIndex((p) => p.slug === pieceSlug);

  return (
    <ViewPane center={false}>
      <div className={s.page}>
        <aside className={s.menu}>
          <div className={s.head}>
            <h1 className={s.title}>{t.gallery.title}</h1>
            <p className={s.count}>{t.gallery.piecesCount.replace("{n}", String(illustrations.length))}</p>
          </div>

          <div className={s.section}>
            <SectionLabel id="gallery-type" className={s.sectionLabel}>
              {t.gallery.typeLabel}
            </SectionLabel>
            <div role="group" aria-labelledby="gallery-type" className={s.filters}>
              {[{ id: "all", count: illustrations.length }, ...categories].map((c) => (
                <Button
                  key={c.id}
                  size="sm"
                  block
                  variant={c.id === type ? "primary" : "ghost"}
                  aria-pressed={c.id === type}
                  onClick={() => pickType(c.id)}
                  className="justify-between"
                >
                  <span>{label(c.id)}</span>
                  <span className={s.filterCount}>{c.count}</span>
                </Button>
              ))}
            </div>
          </div>

          <div className={s.section}>
            <SectionLabel className={s.sectionLabel}>{t.gallery.moreLabel}</SectionLabel>
            <div className={s.links}>
              <a
                href={LINKS.instagramArt}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick("nav")}
                className={s.link}
              >
                {t.gallery.instagram}
              </a>
              <Link href="/contact" onClick={() => playClick("nav")} className={s.link}>
                {t.gallery.commissions}
              </Link>
            </div>
          </div>
        </aside>

        <div className={s.galleryWrap}>
          {/* key: replay the fade when the filter changes. */}
          <div key={type} className={`animate-fade ${s.grid}`}>
            {shown.map((ill, i) => {
              const three = SPAN[shapes.three[i]];
              const two = SPAN[shapes.two[i]];
              const wide = three.c > 1;
              const style = {
                "--c3": three.c,
                "--r3": three.r,
                "--c2": two.c,
                "--r2": two.r,
                "--ar": `${ill.width} / ${ill.height}`,
              } as React.CSSProperties;
              const image = ill.image ? (
                <Image
                  src={ill.image}
                  alt=""
                  fill
                  sizes={
                    wide
                      ? "(max-width: 899px) 100vw, 660px"
                      : "(max-width: 559px) 100vw, (max-width: 899px) 50vw, 330px"
                  }
                  className={s.img}
                  style={ill.focus ? { objectPosition: ill.focus } : undefined}
                />
              ) : null;
              return (
                <button
                  key={ill.slug}
                  ref={(el) => {
                    if (el) tileRefs.current.set(ill.slug, el);
                    else tileRefs.current.delete(ill.slug);
                  }}
                  type="button"
                  onClick={() => openPiece(ill.slug)}
                  aria-label={ill.title}
                  className={`${s.tile} ${showCaptions ? s.captioned : ""}`}
                  style={style}
                >
                  {showCaptions ? (
                    <>
                      <span className={s.frame}>{image}</span>
                      <span className={s.caption}>
                        <span>{ill.title}</span>
                        <span>{label(ill.medium)}</span>
                      </span>
                    </>
                  ) : (
                    image
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {pieceIndex !== -1 ? (
        <Viewer
          piece={shown[pieceIndex]}
          index={pieceIndex}
          total={shown.length}
          category={label(shown[pieceIndex].medium)}
          onClose={closePiece}
          onStep={stepPiece}
        />
      ) : null}
    </ViewPane>
  );
}

function Viewer({
  piece,
  index,
  total,
  category,
  onClose,
  onStep,
}: {
  piece: Illustration;
  index: number;
  total: number;
  category: string;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
}) {
  const { t } = useLocale();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Body scroll lock and first focus, for as long as the viewer is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Esc closes, arrows step through the current filter, Tab stays inside.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onStep(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onStep(1);
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button:not(:disabled)");
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onStep]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={piece.title} className={s.viewer}>
      <div className={s.stage}>
        {piece.image ? (
          <Image
            key={piece.slug}
            src={piece.image}
            alt={piece.title}
            fill
            priority
            sizes="(max-width: 899px) 100vw, calc(100vw - 390px)"
            style={{ objectFit: "contain" }}
          />
        ) : null}
      </div>

      <div className={s.side}>
        <div className={s.sideTop}>
          <span className={s.counter}>
            {pad(index + 1)} / {pad(total)}
          </span>
          <Button ref={closeRef} icon onClick={onClose} aria-label={t.gallery.close}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <h2 className={s.viewerTitle}>{piece.title}</h2>

        <dl className={s.facts}>
          <div className={s.fact}>
            <dt>{t.gallery.typeLabel}</dt>
            <dd>{category}</dd>
          </div>
          {piece.year ? (
            <div className={s.fact}>
              <dt>{t.gallery.yearLabel}</dt>
              <dd>{piece.year}</dd>
            </div>
          ) : null}
          <div className={s.fact}>
            <dt>{t.gallery.mediumLabel}</dt>
            <dd>{piece.tool}</dd>
          </div>
        </dl>

        {total > 1 ? (
          <div className={s.navRow}>
            <Button icon onClick={() => onStep(-1)} aria-label={t.gallery.prev}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button icon onClick={() => onStep(1)} aria-label={t.gallery.next}>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        ) : null}
      </div>
    </div>,
    document.body
  );
}
