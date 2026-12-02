"use client";

import { ViewPane } from "@/components/chrome/view-pane";
import { PresentationCard } from "@/components/qr-card/PresentationCard";
import { SocialBar } from "@/components/qr-card/SocialBar";
import { PinguChatWindow, PinguSuggestions, usePinguChat } from "@/components/hub/pingu-chat";
import { HubFooter } from "@/components/hub/hub-footer";
import FeaturedWork from "@/components/featured-work/FeaturedWork";
import s from "./hero.module.css";

// The hub: a 2×2 grid on top (card | chat, then links | suggestions),
// Featured below, then the footer. The chat window is sized by the
// grid, not by JS: it sits absolutely inside its cell, so the row's
// height comes from the card alone and the window always matches it.
export function Hero() {
  const chat = usePinguChat();

  return (
    <ViewPane center={false}>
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
          <div className={s.suggestions} data-hub="suggestions">
            <PinguSuggestions chat={chat} />
          </div>
        </div>

        <FeaturedWork allWorkHref="/work" />

        <HubFooter />
      </div>
    </ViewPane>
  );
}
