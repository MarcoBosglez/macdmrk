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
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type Ref } from "react";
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

// forwardRef so a caller can focus it (the work filter returns focus to
// its button when the menu closes). React 18 doesn't pass ref as a prop.
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, AsButton | AsLink>(function Button(props, ref) {
  if (props.href !== undefined) {
    const { variant, size, icon, block, className, href, external, ...rest } = props as AsLink;
    const cls = buttonClass({ variant, size, icon, block }, className);
    if (external) {
      return <a ref={ref as Ref<HTMLAnchorElement>} href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest} />;
    }
    // mailto:, tel: and full URLs aren't pages of this site: a plain link.
    return /^[a-z][a-z0-9+.-]*:/i.test(href) ? (
      <a ref={ref as Ref<HTMLAnchorElement>} href={href} className={cls} {...rest} />
    ) : (
      <Link ref={ref as Ref<HTMLAnchorElement>} href={href} className={cls} {...rest} />
    );
  }
  const { variant, size, icon, block, className, type = "button", ...rest } = props as AsButton;
  return <button ref={ref as Ref<HTMLButtonElement>} type={type} className={buttonClass({ variant, size, icon, block }, className)} {...rest} />;
});
