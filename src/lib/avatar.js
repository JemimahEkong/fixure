/**
 * Deterministic local artisan avatars.
 *
 * SVGs are pre-generated at build/setup time into public/images/artisans/
 * from DiceBear (Notionists style) using the artisan's stable id as seed.
 * No external avatar network requests are made at render time.
 *
 * Real API artisans should keep their uploaded profile image: `artisan.image`
 * always wins. The generated avatar is only a fallback for known sample ids.
 */

export const KNOWN_AVATAR_IDS = [
  "sample-1",
  "sample-2",
  "sample-3",
  "sample-4",
  "art-1",
  "art-2",
  "art-3",
  "art-4",
  "art-5",
  "art-6",
  "art-7",
  "art-8",
  "art-9",
  "art-10",
  "art-11",
  "art-12",
  "art-13",
  "art-14",
];

const KNOWN_AVATAR_SET = new Set(KNOWN_AVATAR_IDS);

export function getArtisanAvatar(artisan) {
  if (!artisan) return null;
  if (artisan.image) return artisan.image;
  const id = artisan.id || artisan.artisanId;
  if (id && KNOWN_AVATAR_SET.has(id)) {
    return `/images/artisans/${id}.svg`;
  }
  return null;
}

export function getArtisanDisplayName(artisan) {
  if (!artisan) return "Artisan";
  const first = (artisan.firstName || "").trim();
  const last = (artisan.lastName || "").trim();
  const full = `${first} ${last}`.trim();
  if (full) return full;
  if (artisan.name) return artisan.name;
  if (artisan.businessName) return artisan.businessName;
  return "Fixure artisan";
}

export function getArtisanInitials(artisan) {
  if (!artisan) return "?";
  if (artisan.initials) return artisan.initials;
  const first = (artisan.firstName || "").trim();
  const last = (artisan.lastName || "").trim();
  if (first || last) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || "?";
  }
  if (artisan.name) {
    const parts = artisan.name.trim().split(/\s+/);
    return `${parts[0]?.charAt(0) || ""}${parts[1]?.charAt(0) || ""}`.toUpperCase();
  }
  return "?";
}
