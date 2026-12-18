// Text, number, date and select fields: one look for every form on the
// site. inputClass() for a <select> or <textarea>; className for width
// and alignment only.
//
//   <Input value={v} onChange={…} placeholder="70.5" />
//   <select className={inputClass()}>…</select>

import { forwardRef, type InputHTMLAttributes } from "react";
import s from "./ui.module.css";

export function inputClass(extra?: string) {
  return [s.input, extra].filter(Boolean).join(" ");
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...rest },
  ref,
) {
  return <input ref={ref} className={inputClass(className)} {...rest} />;
});
