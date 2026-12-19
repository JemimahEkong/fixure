/**
 * Canonical service categories. Slugs are used in URLs, layout/artwork keys
 * and seed data; names match the primary categories used during registration.
 */
export const SERVICE_CATEGORIES = Object.freeze([
  {
    slug: "plumbing",
    name: "Plumbing",
    shortDescription: "Leaks, pipes, taps & installations",
    description:
      "From a dripping tap to a full bathroom refit, find plumbers who diagnose the problem clearly, quote before work starts and leave the space dry and tidy.",
    commonJobs: ["Leak repair", "Tap & toilet replacement", "Shower installation", "Drain clearing"],
    artworkTone: "teal",
  },
  {
    slug: "electrical",
    name: "Electrical Repairs",
    shortDescription: "Wiring, sockets, lighting & fixtures",
    description:
      "Sockets, lighting, fuse boards and fault finding handled by electricians who take safety seriously and explain exactly what needs doing.",
    commonJobs: ["Fault finding", "Socket & switch repair", "Light fitting installation", "Fuse board checks"],
    artworkTone: "orange",
  },
  {
    slug: "ac-repairs",
    name: "AC Repairs",
    shortDescription: "Servicing, cooling faults & installs",
    description:
      "Keep every room comfortable with AC servicing, cooling fault diagnosis, cleaning and new unit installation from experienced technicians.",
    commonJobs: ["AC servicing", "Cooling fault diagnosis", "Gas top-up", "New unit installation"],
    artworkTone: "sky",
  },
  {
    slug: "painting",
    name: "Painting",
    shortDescription: "Interior walls, exteriors & touch-ups",
    description:
      "Fresh finishes for single rooms, whole homes and exterior walls — with careful prep, clean edges and clear estimates for materials and labour.",
    commonJobs: ["Interior room painting", "Exterior painting", "Wall repairs & touch-ups", "Door & trim finishing"],
    artworkTone: "orange",
  },
  {
    slug: "carpentry",
    name: "Carpentry",
    shortDescription: "Furniture, shelving, doors & trim",
    description:
      "Built-in shelving, door hanging, furniture repair and custom woodwork from carpenters who measure twice and finish properly.",
    commonJobs: ["Door repair & hanging", "Shelving & storage", "Furniture assembly", "Custom woodwork"],
    artworkTone: "amber",
  },
  {
    slug: "cleaning",
    name: "Cleaning",
    shortDescription: "Deep cleans, move-outs & upkeep",
    description:
      "Deep cleans, move-in and move-out resets and regular home upkeep from reliable cleaners who bring the right supplies and respect your space.",
    commonJobs: ["Deep home clean", "Move-in / move-out clean", "Kitchen & bathroom deep clean", "Regular upkeep"],
    artworkTone: "teal",
  },
  {
    slug: "mechanics",
    name: "Mechanics",
    shortDescription: "Vehicle diagnostics & repairs",
    description:
      "Diagnostics, servicing and repairs for the vehicles your household or business depends on, explained in plain language with quotes before work begins.",
    commonJobs: ["Vehicle diagnostics", "Brake inspection & repair", "Battery & starter issues", "Routine servicing"],
    artworkTone: "navy",
  },
]);

export const CATEGORY_BY_SLUG = Object.freeze(
  SERVICE_CATEGORIES.reduce((result, category) => {
    result[category.slug] = category;
    return result;
  }, {}),
);

export const CATEGORY_BY_NAME = Object.freeze(
  SERVICE_CATEGORIES.reduce((result, category) => {
    result[category.name] = category;
    return result;
  }, {}),
);

export function getCategory(slug) {
  return CATEGORY_BY_SLUG[slug] || null;
}

export function getCategoryName(slug) {
  return CATEGORY_BY_SLUG[slug]?.name || "Service";
}

export const SAMPLE_LOCATIONS = Object.freeze([
  "Lekki, Lagos",
  "Ajah, Lagos",
  "Ikeja, Lagos",
  "Yaba, Lagos",
  "Surulere, Lagos",
  "Victoria Island, Lagos",
  "Ikorodu, Lagos",
  "Gbagada, Lagos",
]);

/** Map human-readable route slugs to canonical category slugs. */
export const CATEGORY_SLUG_ALIASES = Object.freeze({
  "electrical-repairs": "electrical",
  "ac": "ac-repairs",
});

export function normalizeCategorySlug(raw) {
  const slug = String(raw || "").trim().toLowerCase();
  return CATEGORY_SLUG_ALIASES[slug] || slug;
}
