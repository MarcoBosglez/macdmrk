"use client";

import { BotOff } from "lucide-react";
import { ViewPane } from "@/components/chrome/view-pane";
import { CoverPortrait } from "./CoverPortrait";
import { ReceiptExperience } from "@/components/experience/ReceiptExperience";

export function AboutContent({ coverPhotoReady }: { coverPhotoReady: boolean }) {
  return (
    <ViewPane>
      {/* Desktop: portrait and the note stacked on the left,
          the receipt on the right, so the page fits on one screen.
          Phones keep the old order (portrait, receipt, note):
          the left wrapper dissolves into the grid there and order-*
          places each piece. */}
      <div className="grid w-full max-w-[1000px] gap-3.5 md:grid-cols-2 md:items-center">
        <div className="contents md:flex md:flex-col md:gap-3.5">
          <div className="order-1" data-pop-target>
            <CoverPortrait photoReady={coverPhotoReady} />
          </div>

          <div data-pop-target className="order-3 mt-6 flex items-start gap-2.5 rounded-[14px] border border-dashed border-line px-3 py-2.5 md:mt-0">
            <BotOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            <p className="font-mono text-[11px] leading-relaxed text-muted">
              AI usage only to assist to code generation.
            </p>
          </div>
        </div>

        <div className="order-2" data-pop-target>
          <ReceiptExperience />
        </div>
      </div>
    </ViewPane>
  );
}
