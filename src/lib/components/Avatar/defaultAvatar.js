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

export const DEFAULT_AVATAR_PHOTOS = [
  "1438761681033-6461ffad8d80",
  "1456327102063-fb5054efe647",
  "1548142813-c348350df52b",
  "1506277886164-e25aa3f4ef7f",
  "1502685104226-ee32379fefbe",
  "1583195764036-6dc248ac07d9",
  "1534528741775-53994a69daeb",
  "1535713875002-d1d0cf377fde",
  "1488426862026-3ee34a7d66df",
  "1484515991647-c5760fcecfc7",
  "1558203728-00f45181dd84",
  "1517841905240-472988babdf9",
  "1520813792240-56fc4a3765a7",
  "1607746882042-944635dfe10e",
  "1560250097-0b93528c311a",
  "1545167622-3a6ac756afa4",
  "1499952127939-9bbf5af6c51c",
  "1491349174775-aaafddd81942",
  "1564564321837-a57b7070ac4f",
  "1524504388940-b1c1722653e1",
  "1528892952291-009c663ce843",
  "1463453091185-61582044d556",
  "1474176857210-7287d38d27c6",
  "1551836022-d5d88e9218df",
  "1506794778202-cad84cf45f1d",
  "1504593811423-6dd665756598",
  "1590086782957-93c06ef21604",
  "1539571696357-5a69c17a67c6",
  "1537511446984-935f663eb1f4",
  "1489424731084-a5d8b219a5bb",
  "1485206412256-701ccc5b93ca",
  "1559839734-2b71ea197ec2",
  "1519085360753-af0119f7cbe7",
  "1521119989659-a83eee488004",
  "1614283233556-f35b0c801ef1",
  "1573496359142-b8d87734a5a2",
  "1546961329-78bef0414d7c",
  "1500648767791-00dcc994a43e",
  "1496345875659-11f7dd282d1d",
  "1566492031773-4f4e44671857",
  "1531123897727-8f129e1688ce",
  "1530268729831-4b0b9e170218",
  "1472099645785-5658abf4ff4e",
  "1479936343636-73cdc5aae0c3",
  "1554151228-14d9def656e4",
  "1507003211169-0a1dd7228f2d",
  "1509967419530-da38b4704bc6",
  "1595152772835-219674b2a8a6",
  "1544005313-94ddf0286df2",
  "1540569014015-19a7be504e3a",
  "1492562080023-ab3db95bfbce",
  "1487573884658-a5d3c667584e",
  "1561406636-b80293969660",
  "1519244703995-f4e0f30006d5",
  "1525134479668-1bee5c7c6845",
  "1618077360395-f3068be8e001",
  "1580489944761-15a19d654956",
  "1547425260-76bcadfb4f2c",
  "1504257432389-52343af06ae3",
  "1501196354995-cbb51c65aaea",
  "1567532939604-b6b5b0db2604",
  "1531746020798-e6953c6e8e04",
  "1533227268428-f9ed0900fb3b",
  "1487412720507-e7ab37603c6f",
  "1481214110143-ed630356e1bb",
  "1557862921-37829c790f19",
  "1508214751196-bcfd4ca60f91",
  "1517365830460-955ce3ccd263",
  "1599566150163-29194dcaad36",
  "1552058544-f2b08422138a",
  "1543610892-0b1f7e6d8ac1",
  "1494790108377-be9c29b29330",
  "1489980557514-251d61e3eeb6",
  "1563237023-b1e970526dcb",
  "1522075469751-3a6694fb2f61",
  "1527980965255-d3b416303d12",
];

const PHOTO_WIDTHS = [96, 192, 288];

export function defaultAvatarPhoto(index, size = 40) {
  const id = DEFAULT_AVATAR_PHOTOS[index % DEFAULT_AVATAR_PHOTOS.length];
  const width = PHOTO_WIDTHS.find((w) => w >= size * 2) ?? PHOTO_WIDTHS.at(-1);
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=facearea&facepad=3&q=70&w=${width}&h=${width}`;
}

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

export function defaultAvatarIndex(seed) {
  return seedHash(seed) % DEFAULT_AVATAR_COMBINATIONS;
}

export function defaultAvatar(seed) {
  return defaultAvatarByIndex(defaultAvatarIndex(seed));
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
