import { Hero } from "@/components/hub/hero";
import { HOME_DESCRIPTION, HOME_JSON_LD, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ description: HOME_DESCRIPTION, path: "/" });

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD).replace(/</g, "\\u003c") }}
      />
      <Hero />
    </>
  );
}
