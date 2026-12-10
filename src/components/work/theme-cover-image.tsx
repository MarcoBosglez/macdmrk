"use client";

// A project's cover image, in matching dark/light-mode art — crossfades
// between the two when the site's light/dark toggle changes instead of
// hard-swapping. Both images are always mounted (just opacity-toggled):
// rendering the light version only once needed would mean waiting on
// its own network/decode time before it could fade in.
//
// "Light" here tracks the same light/dark toggle PrefsPill exposes
// (dark vs "electric") — mint and aurora (reached via the hub's eyes
// easter egg, not that toggle) keep the dark-mode art, which these
// pieces were designed to read fine against either way.

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeCoverImage({
  srcDark,
  srcLight,
  alt,
  sizes,
  className,
  priority,
}: {
  srcDark: string;
  srcLight?: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isLight = mounted && resolvedTheme === "electric";

  if (!srcLight) {
    return <Image src={srcDark} alt={alt} fill sizes={sizes} className={className} priority={priority} />;
  }

  return (
    <>
      <Image
        src={srcDark}
        alt={alt}
        fill
        sizes={sizes}
        className={className}
        priority={priority}
        style={{ opacity: isLight ? 0 : 1, transition: "opacity 0.4s ease" }}
      />
      <Image
        src={srcLight}
        alt=""
        aria-hidden="true"
        fill
        sizes={sizes}
        className={className}
        style={{ opacity: isLight ? 1 : 0, transition: "opacity 0.4s ease" }}
      />
    </>
  );
}
