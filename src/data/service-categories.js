import {
  Droplet,
  Zap,
  Snowflake,
  Paintbrush,
  Hammer,
  Sparkles,
  Wrench,
} from "lucide-react";

export const SERVICE_CATEGORIES = [
  {
    id: "plumbing",
    slug: "plumbing",
    href: "/services/plumbing",
    name: "Plumbing",
    description: "Leaks, pipes, taps & installations",
    tone: "teal",
    Icon: Droplet,
  },
  {
    id: "electrical",
    slug: "electrical",
    href: "/services/electrical-repairs",
    name: "Electrical Repairs",
    description: "Wiring, sockets, lighting & fixtures",
    tone: "amber",
    Icon: Zap,
  },
  {
    id: "ac",
    slug: "ac-repairs",
    href: "/services/ac-repairs",
    name: "AC Repairs",
    description: "Servicing, cooling faults & installs",
    tone: "sky",
    Icon: Snowflake,
  },
  {
    id: "painting",
    slug: "painting",
    href: "/services/painting",
    name: "Painting",
    description: "Interior walls, exteriors & touch-ups",
    tone: "orange",
    Icon: Paintbrush,
  },
  {
    id: "carpentry",
    slug: "carpentry",
    href: "/services/carpentry",
    name: "Carpentry",
    description: "Furniture, shelving, doors & trim",
    tone: "amber",
    Icon: Hammer,
  },
  {
    id: "cleaning",
    slug: "cleaning",
    href: "/services/cleaning",
    name: "Cleaning",
    description: "Deep cleans, move-outs & upkeep",
    tone: "teal",
    Icon: Sparkles,
  },
  {
    id: "mechanics",
    slug: "mechanics",
    href: "/services/mechanics",
    name: "Mechanics",
    description: "Vehicle diagnostics & repairs",
    tone: "navy",
    Icon: Wrench,
  },
];

export function getCategoryBySlug(slug) {
  return SERVICE_CATEGORIES.find((category) => category.slug === slug) || null;
}
