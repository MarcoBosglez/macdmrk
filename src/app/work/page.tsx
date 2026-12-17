import { PROJECTS } from "@/lib/data/projects";
import { WorkView } from "@/components/work/work-view";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Software projects by Marco Bosquez in game AI, pathfinding, machine learning, data analysis and full-stack web development.",
  path: "/work",
});

export default function WorkPage() {
  return <WorkView projects={PROJECTS} />;
}
