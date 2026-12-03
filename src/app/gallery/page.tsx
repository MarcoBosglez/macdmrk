import { ILLUSTRATIONS } from "@/lib/data/illustrations";
import { IllustrationsGallery } from "@/components/gallery/illustrations-gallery";

export default function GalleryPage() {
  return <IllustrationsGallery illustrations={ILLUSTRATIONS} />;
}
