import { ILLUSTRATIONS } from "@/lib/data/illustrations";
import { IllustrationsGallery } from "@/components/gallery/illustrations-gallery";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Illustrations",
  description:
    "Digital illustrations, portraits and paintings by Marco Bosquez.",
  path: "/gallery",
});

export default function GalleryPage() {
  return <IllustrationsGallery illustrations={ILLUSTRATIONS} />;
}
