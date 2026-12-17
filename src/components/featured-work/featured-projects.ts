// Content for the homepage "Featured" section — derived from PROJECTS in
// src/lib/data/projects.ts, not edited by hand. To change what shows
// up here, mark a project `featured: true` (or unmark one) there; the
// first 3 featured projects (in PROJECTS order) show up here
// automatically, in sync with the ★ Featured row on /work.

import { PROJECTS, type Project } from "@/lib/data/projects";

export const featuredProjects: Project[] = PROJECTS.filter((p) => p.featured).slice(0, 3);
