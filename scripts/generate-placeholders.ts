/**
 * Generates elegant local placeholder artwork into public/seed/*.svg.
 *
 * No canvas/sharp dependency — pure SVG: charcoal background, faint gold
 * arabesque lattice, thin double gold frame, diamond ornament, and a
 * centered serif label. Run with: npm run placeholders
 *
 * File names mirror the references in src/lib/seed-data.ts.
 *
 * NOTE: this script only generates SVG imagery. The VIDEO gallery seed
 * items (public/seed/gallery-video-1.mp4, gallery-video-2.mp4) are tiny
 * pre-generated H.264 sample reels (charcoal/gold brand slates, made with
 * ffmpeg) and are committed as-is — replace them with real workshop footage
 * uploaded to Supabase Storage in production.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = join(process.cwd(), "public", "seed");

const CHARCOAL = "#1C1C1E";
const CHARCOAL_DEEP = "#141416";
const GOLD = "#C9A227";
const GOLD_SOFT = "#E8C766";

interface Placeholder {
  name: string;
  label: string;
  sub?: string;
  /** wide = 1600×900 (heroes/og), square = 1200×1200, portrait default 1200×900 */
  size?: "wide" | "square" | "default";
  /** bare = pure art (frame + lattice + diamond), no baked text — for hero
   *  slides whose headline is rendered by the page itself. */
  bare?: boolean;
}

const SIZES = {
  wide: { w: 1600, h: 900 },
  square: { w: 1200, h: 1200 },
  default: { w: 1200, h: 900 },
};

function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function svg(p: Placeholder): string {
  const label = esc(p.label);
  const sub = p.sub ? esc(p.sub) : undefined;
  const { w, h } = SIZES[p.size ?? "default"];
  const inset = Math.round(Math.min(w, h) * 0.055);
  const inset2 = inset + 10;
  const cx = w / 2;
  const cy = h / 2;
  const diamond = 26;
  const labelSize = Math.round(Math.min(w, h) * 0.055);
  const subSize = Math.round(labelSize * 0.42);
  const patternId = `lat-${p.name}`;

  // 8-point-star-ish arabesque lattice via overlapping rotated squares.
  const tile = 120;
  const half = tile / 2;
  const lattice = `
    <g fill="none" stroke="${GOLD}" stroke-width="1">
      <rect x="${half - 34}" y="${half - 34}" width="68" height="68"/>
      <rect x="${half - 34}" y="${half - 34}" width="68" height="68" transform="rotate(45 ${half} ${half})"/>
      <circle cx="${half}" cy="${half}" r="10"/>
    </g>`;

  // NOTE: the XML declaration is required — Next's image optimizer only
  // detects SVG (for dangerouslyAllowSVG passthrough) when the file begins
  // with "<?xml".
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">
  <defs>
    <radialGradient id="bg-${p.name}" cx="50%" cy="42%" r="75%">
      <stop offset="0%" stop-color="${CHARCOAL}"/>
      <stop offset="100%" stop-color="${CHARCOAL_DEEP}"/>
    </radialGradient>
    <linearGradient id="gold-${p.name}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${GOLD_SOFT}"/>
      <stop offset="55%" stop-color="${GOLD}"/>
      <stop offset="100%" stop-color="${GOLD}"/>
    </linearGradient>
    <pattern id="${patternId}" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse">
      ${lattice}
    </pattern>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg-${p.name})"/>
  <rect width="${w}" height="${h}" fill="url(#${patternId})" opacity="0.05"/>

  <!-- double gold frame -->
  <rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" fill="none" stroke="${GOLD}" stroke-width="1.5" opacity="0.85"/>
  <rect x="${inset2}" y="${inset2}" width="${w - inset2 * 2}" height="${h - inset2 * 2}" fill="none" stroke="${GOLD}" stroke-width="0.75" opacity="0.45"/>

  <!-- diamond ornament -->
  <g transform="translate(${cx} ${p.bare ? cy : cy - labelSize * 1.6})" opacity="0.95">
    <rect x="${-diamond / 2}" y="${-diamond / 2}" width="${diamond}" height="${diamond}" transform="rotate(45)" fill="none" stroke="url(#gold-${p.name})" stroke-width="1.5"/>
    <rect x="${-diamond / 4}" y="${-diamond / 4}" width="${diamond / 2}" height="${diamond / 2}" transform="rotate(45)" fill="url(#gold-${p.name})"/>
  </g>

  ${p.bare ? "" : `<!-- eyebrow -->
  <text x="${cx}" y="${cy - labelSize * 0.55}" text-anchor="middle"
    font-family="Georgia, 'Times New Roman', serif" font-size="${subSize}"
    letter-spacing="${subSize * 0.45}" fill="${GOLD}" opacity="0.9">DECORE KUWAIT</text>

  <!-- label -->
  <text x="${cx}" y="${cy + labelSize * 0.45}" text-anchor="middle"
    font-family="Georgia, 'Times New Roman', serif" font-size="${labelSize}"
    fill="#FAF7F0">${label}</text>

  ${sub ? `<text x="${cx}" y="${cy + labelSize * 1.35}" text-anchor="middle"
    font-family="Georgia, 'Times New Roman', serif" font-size="${subSize}"
    font-style="italic" fill="#8A8578">${sub}</text>` : ""}

  <!-- baseline rule -->
  <line x1="${cx - 90}" y1="${cy + labelSize * (p.sub ? 2.0 : 1.35)}" x2="${cx + 90}" y2="${cy + labelSize * (p.sub ? 2.0 : 1.35)}" stroke="${GOLD}" stroke-width="1" opacity="0.7"/>`}
</svg>
`;
}

const projectSlugs: [string, string][] = [
  ["mishref-villa-majlis", "Royal Majlis — Mishref Villa"],
  ["salmiya-penthouse-ceiling", "Skyline Penthouse — Salmiya"],
  ["avenues-boutique", "Boutique Fit-Out — The Avenues"],
  ["kuwait-city-law-office", "Law Firm HQ — Kuwait City"],
  ["jabriya-family-home", "Family Residence — Jabriya"],
  ["fahaheel-restaurant", "Seafood Restaurant — Fahaheel"],
];

const stepSubs = [
  "Site Survey",
  "Framing & Boards",
  "Detail Carving",
  "Final Reveal",
];

const placeholders: Placeholder[] = [
  // heroes (bare — the page renders the animated headline over this art)
  { name: "hero-1", label: "Ceilings That Crown Your Space", size: "wide", bare: true },
  { name: "hero-2", label: "Where Light Meets Sculpture", size: "wide", bare: true },
  { name: "hero-3", label: "Fifteen Years of Quiet Perfection", size: "wide", bare: true },
  // services
  { name: "service-gypsum-ceiling", label: "Gypsum Ceiling" },
  { name: "service-tv-wall", label: "TV Wall Designs" },
  { name: "service-decorative-walls", label: "Decorative Walls" },
  { name: "service-office", label: "Office Decoration" },
  { name: "service-villa", label: "Villa Decoration" },
  { name: "service-commercial", label: "Commercial Projects" },
  { name: "service-false-ceiling", label: "False Ceiling" },
  { name: "service-lighting", label: "Lighting Design" },
  // projects (4 steps each — step 1 doubles as "before", step 4 as "after")
  ...projectSlugs.flatMap(([slug, title]) =>
    stepSubs.map((sub, i) => ({
      name: `project-${slug}-${i + 1}`,
      label: title,
      sub,
    }))
  ),
  // gallery extras
  ...Array.from({ length: 12 }, (_, i) => ({
    name: `gallery-${i + 1}`,
    label: "Moments of Craft",
    sub: `Gallery ${i + 1}`,
  })),
  // team & about
  ...Array.from({ length: 4 }, (_, i) => ({
    name: `team-${i + 1}`,
    label: "Master Craftsman",
    sub: `Atelier Team ${i + 1}`,
    size: "square" as const,
  })),
  { name: "about-atelier", label: "An Atelier, Not a Contractor" },
  // default Open Graph image
  { name: "og-default", label: "Decore Kuwait", sub: "Luxury Gypsum Decoration", size: "wide" },
];

mkdirSync(OUT_DIR, { recursive: true });
for (const p of placeholders) {
  writeFileSync(join(OUT_DIR, `${p.name}.svg`), svg(p), "utf8");
}
console.log(`Generated ${placeholders.length} placeholder SVGs in public/seed/`);
