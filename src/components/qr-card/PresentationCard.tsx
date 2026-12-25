"use client";

import { useId, useMemo } from "react";
import QRCode from "qrcode";
import { SwitchEyeMusicControl, SwitchEyeName } from "@/components/hub/switch-eye";
import { useLocale } from "@/components/providers/locale-provider";
import { LINKS } from "@/lib/data/links";
import { AchievementsBack } from "./AchievementsBack";
import { FlipCard, FlipCornerTab } from "./FlipCard";
import s from "./presentation-card.module.css";

// Front ported 1:1 from the reference's "L" flip card — see
// card-reference/qr-presentation-cards.html. This is the hub's main
// "who am I" card (not a modal/popup) — it replaced the old plain
// about-card + a separate QR-button overlay. Chips and role come from
// the dictionary (t.hub.*) so the card is fully localized. The back is
// the achievements screen (AchievementsBack).

// A single <path> of 1x1 squares, one per dark module — same technique
// the reference's own mockup QR uses. `qrcode`'s `create()` is a pure,
// synchronous computation (no network/canvas), safe to memoize.
function useQrPath(url: string) {
  return useMemo(() => {
    const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
    const { size, data } = qr.modules;
    let d = "";
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (data[row * size + col]) d += `M${col} ${row}h1v1h-1z`;
      }
    }
    return { d, size };
  }, [url]);
}

export function PresentationCard() {
  const { t } = useLocale();
  const nameId = useId();
  const url = LINKS.site;
  const qr = useQrPath(url);

  async function handleShare() {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Marco Bosquez", url });
        return;
      }
      await navigator.clipboard.writeText(url);
    } catch {
      // Share sheet dismissed, or clipboard blocked — no-op either way.
    }
  }

  // Clicking the QR doesn't turn the card, so it can be pointed at or
  // long-pressed without the card flipping away.
  const qrGraphic = (
    <span className={s.qrCol} onClick={(e) => e.stopPropagation()}>
      <span className={s.qrBox}>
        <svg
          viewBox={`0 0 ${qr.size} ${qr.size}`}
          role="img"
          aria-label={`QR code that opens ${url}`}
          shapeRendering="crispEdges"
          style={{ width: "100%", height: "auto", display: "block" }}
        >
          <rect width={qr.size} height={qr.size} fill="#effff4" />
          <path d={qr.d} fill="#062012" />
        </svg>
      </span>
    </span>
  );

  return (
    <div className={s.scope}>
      {/* A click anywhere on the front turns the card over; the eyes,
          the music control and the QR stop their own clicks. A click
          anywhere on the back (achievements) turns it back. */}
      <FlipCard
        label={t.hub.flipCard.cardLabel}
        frontClassName={`${s.card} ${s.front}`}
        front={
          <>
            <div className={s.frontLeft}>
              <span className={s.kicker}>
                <SwitchEyeMusicControl />
              </span>
              <div className={s.nameWrap}>
                <SwitchEyeName id={nameId} />
              </div>
              <span className={s.role}>{t.hub.role}</span>
            </div>
            {qrGraphic}
            <span className={s.chipsRow}>
              {t.hub.chips.map((chip, i) => (
                <span key={chip} className={`${s.chip} ${i === 0 ? s.chipSolid : ""}`}>
                  {chip}
                </span>
              ))}
            </span>
            <FlipCornerTab label={t.hub.flipCard.flipLabel} className={s.frontTab} />
          </>
        }
        back={<AchievementsBack />}
      />

      <div className={s.shareRow}>
        <button type="button" className={s.shareBtn} onClick={handleShare}>
          share link ↗
        </button>
      </div>

    </div>
  );
}
