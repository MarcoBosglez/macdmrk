// A small rounded label: a tag, a stack item, a status. Not clickable;
// for something clickable use <Button size="sm">.
//
//   <Chip>TypeScript</Chip>
//   <Chip size="sm" accent>presented</Chip>
//   <Chip size="sm" warn>Top of range hit</Chip>   → coral, needs attention

import type { HTMLAttributes } from "react";
import s from "./ui.module.css";

type Look = { size?: "md" | "sm"; accent?: boolean; warn?: boolean };

export function chipClass({ size = "md", accent, warn }: Look = {}, extra?: string) {
  return [s.chip, size === "sm" ? s.chipSm : s.chipMd, accent && s.chipAccent, warn && s.chipWarn, extra]
    .filter(Boolean)
    .join(" ");
}

export function Chip({ size, accent, warn, className, ...rest }: Look & HTMLAttributes<HTMLSpanElement>) {
  return <span className={chipClass({ size, accent, warn }, className)} {...rest} />;
}
