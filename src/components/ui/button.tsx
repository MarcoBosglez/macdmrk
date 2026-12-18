// The site's one button. Use it for every new button or button-looking
// link instead of styling one by hand (see "Design system" in CLAUDE.md).
//
//   <Button variant="primary" onClick={…}>Play</Button>
//   <Button href="/work">all work</Button>                 → next/link
//   <Button href={url} external>GitHub</Button>            → new tab
//   <Button icon aria-label="Open menu"><MenuIcon /></Button>
//
// variant: primary (filled accent, the main action), secondary (outlined,
// the default), ghost (text only). size: md (44px) or sm (34px).
// Selected state in a group: pass aria-pressed.

import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import s from "./ui.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "sm";

type Look = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Round, icon only. Needs an aria-label. */
  icon?: boolean;
  /** Fills its container's width. */
  block?: boolean;
};

/** The class string, for the rare element that can't be a <Button>. */
export function buttonClass({ variant = "secondary", size = "md", icon, block }: Look = {}, extra?: string) {
  return [s.btn, s[variant], s[size], icon && s.icon, block && s.block, extra].filter(Boolean).join(" ");
}

type AsButton = Look & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined; external?: undefined };
type AsLink = Look &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
    /** Opens in a new tab with rel="noopener noreferrer". */
    external?: boolean;
  };

export function Button(props: AsButton | AsLink) {
  if (props.href !== undefined) {
    const { variant, size, icon, block, className, href, external, ...rest } = props as AsLink;
    const cls = buttonClass({ variant, size, icon, block }, className);
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest} />
    ) : (
      <Link href={href} className={cls} {...rest} />
    );
  }
  const { variant, size, icon, block, className, type = "button", ...rest } = props as AsButton;
  return <button type={type} className={buttonClass({ variant, size, icon, block }, className)} {...rest} />;
}
