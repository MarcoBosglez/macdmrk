"use client";

import { ViewPane } from "@/components/chrome/view-pane";
import { PresentationCard } from "@/components/qr-card/PresentationCard";
import { SocialBar } from "@/components/qr-card/SocialBar";
import { PinguChatWindow, usePinguChat } from "@/components/hub/pingu-chat";
import { HubFooter } from "@/components/hub/hub-footer";
import FeaturedWork from "@/components/featured-work/FeaturedWork";
import s from "./hero.module.css";

// The hub: a grid on top (card and links on the left, pingu's chat on
// the right spanning both rows), Featured below, then the footer. The
// chat window is sized by the grid, not by JS: it sits absolutely inside
// its cell, so the rows' height comes from the card and links alone and
// the window always matches them.
export function Hero() {
  const chat = usePinguChat();

  return (
    <ViewPane footer={false}>
      <div className={s.page}>
        <div className={s.top}>
          <div className={s.card} data-hub="card">
            <PresentationCard />
          </div>
          <div className={s.chat} data-hub="chat">
            <PinguChatWindow chat={chat} className={s.chatWindow} />
          </div>
          <div className={s.links} data-hub="links">
            <SocialBar />
          </div>
        </div>

        <FeaturedWork allWorkHref="/work" />

        <HubFooter />
      </div>
    </ViewPane>
  );
}
