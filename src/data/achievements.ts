// The back of the hub's presentation card: a retro "achievements"
// screen. The header count and progress bar are worked out from this
// list, so adding, removing or unlocking one here updates both.

import type { Localized } from "@/lib/i18n/dictionaries";

export type AchievementIcon = "pen" | "plane" | "gear" | "star" | "robot";

export type Achievement = {
  id: string;
  title: Localized;
  description: Localized;
  /** Pixel icon drawn in the badge square. Locked ones show "?" instead. */
  icon: AchievementIcon | null;
  unlocked: boolean;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-author",
    title: { en: "FIRST AUTHOR", es: "PRIMER AUTOR" },
    description: { en: "Published a journal paper", es: "Publicó en una revista" },
    icon: "pen",
    unlocked: true,
  },
  {
    id: "border-hop",
    title: { en: "BORDER HOP", es: "CRUCE DE FRONTERA" },
    description: { en: "Mexico → Seattle", es: "México → Seattle" },
    icon: "plane",
    unlocked: true,
  },
  {
    id: "ship-it",
    title: { en: "SHIP IT", es: "A PRODUCCIÓN" },
    description: { en: "4+ years of back-end", es: "4+ años de back-end" },
    icon: "gear",
    unlocked: true,
  },
  {
    id: "grad-mode",
    title: { en: "GRAD MODE", es: "MODO POSGRADO" },
    description: { en: "M.S.C.S, AI track", es: "M.S.C.S, área de IA" },
    icon: "star",
    unlocked: true,
  },
  {
    id: "pingu-tamer",
    title: { en: "PINGU TAMER", es: "DOMADOR DE PINGU" },
    description: { en: "Built his own AI chat", es: "Construyó su propio chat de IA" },
    icon: "robot",
    unlocked: true,
  },
  {
    id: "locked",
    title: { en: "???", es: "???" },
    description: { en: "Hire me to unlock", es: "Contrátame para desbloquear" },
    icon: null,
    unlocked: false,
  },
];
