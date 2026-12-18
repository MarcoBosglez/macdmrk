// The site's card: border, 24px corners, theme shadow. Use it for every
// new panel instead of setting a border and radius by hand.
//
//   <Card as="section" tone="deep" className={s.band}>…</Card>
//   <Card inner>…</Card>   → a box inside a card (14px corners, no shadow)
//
// tone: raised (var(--card), the default) or deep (var(--card-deep), the
// quieter fill the case study uses). interactive: the card is clickable.
// className is for layout, padding and motion only.

import type { ComponentPropsWithoutRef, ElementType } from "react";
import s from "./ui.module.css";

type Look = {
  tone?: "raised" | "deep";
  inner?: boolean;
  /** The whole card is a link or button: accent border on hover and focus. */
  interactive?: boolean;
};

/** The class string, for the rare element that can't be a <Card>. */
export function cardClass({ tone = "raised", inner, interactive }: Look = {}, extra?: string) {
  return [s.card, s[tone], inner && s.inner, interactive && s.interactive, extra].filter(Boolean).join(" ");
}

export function Card<T extends ElementType = "div">({
  as,
  tone,
  inner,
  interactive,
  className,
  ...rest
}: Look & { as?: T; className?: string } & Omit<ComponentPropsWithoutRef<T>, "as" | "className">) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cardClass({ tone, inner, interactive }, className)} {...rest} />;
}
