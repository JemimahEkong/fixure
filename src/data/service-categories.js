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
    name: "Plumbing",
    description: "Leaks, pipes, taps & installations",
    Icon: Droplet,
  },
  {
    id: "electrical",
    name: "Electrical Repairs",
    description: "Wiring, sockets, lighting & fixtures",
    Icon: Zap,
  },
  {
    id: "ac",
    name: "AC Repairs",
    description: "Servicing, cooling faults & installs",
    Icon: Snowflake,
  },
  {
    id: "painting",
    name: "Painting",
    description: "Interior walls, exteriors & touch-ups",
    Icon: Paintbrush,
  },
  {
    id: "carpentry",
    name: "Carpentry",
    description: "Furniture, shelving, doors & trim",
    Icon: Hammer,
  },
  {
    id: "cleaning",
    name: "Cleaning",
    description: "Deep cleans, move-outs & upkeep",
    Icon: Sparkles,
  },
  {
    id: "mechanics",
    name: "Mechanics",
    description: "Vehicle diagnostics & repairs",
    Icon: Wrench,
  },
];
