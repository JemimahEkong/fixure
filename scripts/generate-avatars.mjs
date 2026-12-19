import fs from "node:fs";
import path from "node:path";
import { createAvatar } from "@dicebear/core";
import { notionists } from "@dicebear/collection";

const IDS = [
  "sample-1",
  "sample-2",
  "sample-3",
  "sample-4",
  ...Array.from({ length: 14 }, (_, i) => `art-${i + 1}`),
];

const BACKGROUNDS = [
  "E5F4F0", // soft teal
  "FFE8E0", // soft peach
  "E4F0F6", // soft sky
  "FBF0DC", // soft amber
];

const OUT_DIR = path.resolve(process.cwd(), "public/images/artisans");
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const [index, id] of IDS.entries()) {
  const svg = createAvatar(notionists, {
    seed: id,
    backgroundColor: [BACKGROUNDS[index % BACKGROUNDS.length]],
    radius: 22,
    scale: 108,
  }).toString();

  fs.writeFileSync(path.join(OUT_DIR, `${id}.svg`), svg);
}

console.log(`Generated ${IDS.length} avatars in ${OUT_DIR}`);
