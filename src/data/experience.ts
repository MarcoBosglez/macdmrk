// Content for the About page's receipt-styled experience section.
// Newest first — edit freely.

export type Role = {
  id: string;
  type: "work" | "edu";
  role: { en: string; es: string };
  org: string;
  dates: string;
  notes: { en: string[]; es: string[] };
};

export const EXPERIENCE: Role[] = [
  {
    id: "digipen",
    type: "edu",
    role: { en: "M.S. Computer Science, AI", es: "Maestría en Ciencias de la Computación, IA" },
    org: "DigiPen Institute of Technology",
    dates: "2026–2027",
    notes: {
      en: ["AI specialization", "Agentic Engineering Course"],
      es: ["Especialización en IA", "Curso de Ingeniería Agéntica"],
    },
  },
  {
    id: "capgemini",
    type: "work",
    role: { en: "Back-End Developer", es: "Desarrollador Back-End" },
    org: "Capgemini",
    dates: "Apr 2024–May 2026",
    notes: {
      en: [
        "Built backend services connecting Blue (BBVA's AI assistant) to prod",
        "Partnered cross-functionally via code review + Agile ceremonies",
      ],
      es: [
        "Construí servicios backend que conectan a Blue (el asistente de IA de BBVA) con producción",
        "Colaboré entre equipos mediante code review y ceremonias Agile",
      ],
    },
  },
  {
    id: "scale-ai",
    type: "work",
    role: { en: "Back-End Contractor", es: "Contratista Back-End" },
    org: "Scale AI",
    dates: "2022–2024",
    notes: {
      en: [
        "Built TS + Node.js services for large-scale web data collection",
        "Redesigned workflows, cutting processing errors + turnaround time",
      ],
      es: [
        "Construí servicios en TS + Node.js para recolección de datos web a gran escala",
        "Rediseñé flujos de trabajo, reduciendo errores de procesamiento y tiempos de entrega",
      ],
    },
  },
  {
    id: "nds-cognitive-labs",
    type: "work",
    role: { en: "Full-Stack Intern, First Author", es: "Estancia Profesional Full-Stack, Primer Autor" },
    org: "NDS Cognitive Labs",
    dates: "Aug 2022",
    notes: {
      en: [
        "First author on a journal paper",
        "Built a ReactJS app integrating MongoDB + IBM Watson APIs",
      ],
      es: [
        "Primer autor de un artículo de revista",
        "Construí una app en ReactJS integrando las APIs de MongoDB e IBM Watson",
      ],
    },
  },
  {
    id: "tec-de-monterrey",
    type: "edu",
    role: { en: "B.S. Computer Engineering", es: "Ingeniería en Sistemas Computacionales" },
    org: "Tecnológico de Monterrey, CCM",
    dates: "2018–2023",
    notes: {
      en: ["Academic Internship at NDS Cognitive Labs"],
      es: ["Estancia profesional en NDS Cognitive Labs"],
    },
  },
];
