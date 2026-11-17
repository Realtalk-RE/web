const MAP_START = "var(--rt-map-ramp-start)";
const MAP_2 = "var(--rt-map-ramp-2)";
const MAP_3 = "var(--rt-map-ramp-3)";
const MAP_4 = "var(--rt-map-ramp-4)";
const MAP_END = "var(--rt-map-ramp-end)";
const GOLD_1 = "var(--rt-gold-1)";
const GOLD_2 = "var(--rt-gold-2)";
const GOLD_3 = "var(--rt-gold-3)";
const GOLD_4 = "var(--rt-gold-4)";
const GOLD_5 = "var(--rt-gold-5)";
const WHITE = "var(--rt-on-cta)";

export const DEFAULT_AVATAR_PALETTES = [
  { from: MAP_4, to: MAP_END, glyph: WHITE },
  { from: MAP_END, to: MAP_4, glyph: WHITE },
  { from: MAP_3, to: MAP_4, glyph: MAP_END },
  { from: MAP_2, to: MAP_3, glyph: MAP_END },
  { from: MAP_START, to: MAP_2, glyph: MAP_END },
  { from: MAP_2, to: MAP_4, glyph: MAP_END },
  { from: GOLD_1, to: GOLD_2, glyph: GOLD_5 },
  { from: GOLD_2, to: GOLD_3, glyph: GOLD_5 },
  { from: GOLD_4, to: GOLD_5, glyph: WHITE },
  { from: MAP_4, to: GOLD_4, glyph: WHITE },
  { from: MAP_END, to: GOLD_4, glyph: WHITE },
  { from: GOLD_1, to: MAP_2, glyph: MAP_END },
  { from: GOLD_2, to: MAP_3, glyph: MAP_END },
];

export const DEFAULT_AVATAR_ANGLES = [45, 135, 225, 315];

export const DEFAULT_AVATAR_ICONS = [
  "home",
  "key",
  "pin",
  "map",
  "bank",
  "house-split",
  "calculator",
  "tag",
  "receipt",
  "growth",
  "briefcase",
  "lock",
];

export const DEFAULT_AVATAR_WEIGHTS = ["fill", "bold"];

export const DEFAULT_AVATAR_COMBINATIONS =
  DEFAULT_AVATAR_PALETTES.length *
  DEFAULT_AVATAR_ANGLES.length *
  DEFAULT_AVATAR_ICONS.length *
  DEFAULT_AVATAR_WEIGHTS.length;

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

export function seedHash(seed) {
  let hash = FNV_OFFSET;
  for (const byte of new TextEncoder().encode(String(seed))) {
    hash = Math.imul(hash ^ byte, FNV_PRIME) >>> 0;
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35) >>> 0;
  return (hash ^ (hash >>> 16)) >>> 0;
}

export function defaultAvatarByIndex(index) {
  let rest = index;
  const take = (count) => {
    const picked = rest % count;
    rest = Math.floor(rest / count);
    return picked;
  };
  const palette = DEFAULT_AVATAR_PALETTES[take(DEFAULT_AVATAR_PALETTES.length)];
  const angle = DEFAULT_AVATAR_ANGLES[take(DEFAULT_AVATAR_ANGLES.length)];
  const icon = DEFAULT_AVATAR_ICONS[take(DEFAULT_AVATAR_ICONS.length)];
  const weight = DEFAULT_AVATAR_WEIGHTS[take(DEFAULT_AVATAR_WEIGHTS.length)];
  return {
    background: `linear-gradient(${angle}deg, ${palette.from}, ${palette.to})`,
    glyph: palette.glyph,
    icon,
    weight,
  };
}

export function defaultAvatar(seed) {
  return defaultAvatarByIndex(seedHash(seed) % DEFAULT_AVATAR_COMBINATIONS);
}

const DEFAULT_AVATAR_TOKEN = /^avatar:(0|[1-9]\d{0,3})$/;

export function defaultAvatarToken(index) {
  return `avatar:${index}`;
}

export function defaultAvatarIndexFromSrc(src) {
  const match = DEFAULT_AVATAR_TOKEN.exec(src ?? "");
  if (!match) return null;
  const index = Number(match[1]);
  return index < DEFAULT_AVATAR_COMBINATIONS ? index : null;
}

const PLACEHOLDER_PHOTO_HOST = "img.clerk.com";

export function isPlaceholderPhoto(src) {
  try {
    const url = new URL(src);
    if (url.hostname !== PLACEHOLDER_PHOTO_HOST) return false;
    const segment = url.pathname.split("/")[1] ?? "";
    const json = atob(segment.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json).type === "default";
  } catch {
    return false;
  }
}
