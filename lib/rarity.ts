import type { TileRarity } from "@/types/tile";

const rarityThresholds: Array<{ rarity: TileRarity; max: number }> = [
  { rarity: "tiny", max: 50 },
  { rarity: "small", max: 80 },
  { rarity: "medium", max: 94 },
  { rarity: "large", max: 99 },
  { rarity: "legendary", max: 100 },
];

const colorPalettes: Record<TileRarity, string[]> = {
  tiny: ["#d7ff64", "#62f7ff", "#ff7ac8", "#f7f2a1"],
  small: ["#00ffa3", "#75fb4c", "#35d0ff", "#ffb000"],
  medium: ["#ff4ecd", "#29ffc6", "#faff00", "#7c5cff"],
  large: ["#ff6b35", "#00d4ff", "#d7ff00", "#ff3d81"],
  legendary: ["#ffd60a", "#ff00e5", "#00ffd5", "#ffffff"],
};

export function hashString(input: string) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function pickTileRarity(seed: string): TileRarity {
  const roll = hashString(`rarity:${seed}`) % 100;
  return rarityThresholds.find((threshold) => roll < threshold.max)?.rarity ?? "tiny";
}

export function tileSizeForRarity(rarity: TileRarity) {
  switch (rarity) {
    case "tiny":
      return { width: 1, height: 1 };
    case "small":
      return { width: 2, height: 2 };
    case "medium":
      return { width: 3, height: 3 };
    case "large":
      return { width: 5, height: 5 };
    case "legendary":
      return { width: 8, height: 8 };
  }
}

export function pickTileColor(seed: string, rarity: TileRarity) {
  const palette = colorPalettes[rarity];
  return palette[hashString(`color:${seed}`) % palette.length];
}
