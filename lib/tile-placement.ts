import { hashString } from "@/lib/rarity";
import type { PlacedTile } from "@/types/tile";

type NewTile = {
  id: string;
  width: number;
  height: number;
};

type Candidate = {
  x: number;
  y: number;
  score: number;
};

const MIN_GRID_WIDTH = 18;
const MIN_GRID_HEIGHT = 18;
const EXPANSION_STEP = 8;

export function placeTile(existingTiles: PlacedTile[], tile: NewTile) {
  let bounds = getInitialBounds(existingTiles, tile);
  const occupied = buildOccupancy(existingTiles);

  // The placement is deterministic for a tile id and a current grid state:
  // generate every candidate in the current bounds, score it with a seeded
  // hash, then choose the first non-overlapping space. If the grid is packed,
  // expand the bounds and repeat until a valid position exists.
  for (let attempts = 0; attempts < 40; attempts += 1) {
    const candidates = buildCandidates(bounds.width, bounds.height, tile);

    for (const candidate of candidates) {
      if (fits(candidate.x, candidate.y, tile, occupied)) {
        return { x: candidate.x, y: candidate.y };
      }
    }

    bounds = {
      width: bounds.width + EXPANSION_STEP,
      height: bounds.height + EXPANSION_STEP,
    };
  }

  throw new Error("Could not place tile after expanding the grid");
}

function getInitialBounds(existingTiles: PlacedTile[], tile: NewTile) {
  const usedWidth = existingTiles.reduce(
    (max, placed) => Math.max(max, placed.x + placed.width),
    0,
  );
  const usedHeight = existingTiles.reduce(
    (max, placed) => Math.max(max, placed.y + placed.height),
    0,
  );

  return {
    width: Math.max(MIN_GRID_WIDTH, usedWidth + tile.width),
    height: Math.max(MIN_GRID_HEIGHT, usedHeight + tile.height),
  };
}

function buildCandidates(width: number, height: number, tile: NewTile) {
  const candidates: Candidate[] = [];
  const maxX = Math.max(0, width - tile.width);
  const maxY = Math.max(0, height - tile.height);

  for (let y = 0; y <= maxY; y += 1) {
    for (let x = 0; x <= maxX; x += 1) {
      candidates.push({
        x,
        y,
        score: hashString(`candidate:${tile.id}:${x}:${y}`),
      });
    }
  }

  return candidates.sort((a, b) => a.score - b.score);
}

function buildOccupancy(existingTiles: PlacedTile[]) {
  const occupied = new Set<string>();

  for (const tile of existingTiles) {
    for (let y = tile.y; y < tile.y + tile.height; y += 1) {
      for (let x = tile.x; x < tile.x + tile.width; x += 1) {
        occupied.add(`${x}:${y}`);
      }
    }
  }

  return occupied;
}

function fits(x: number, y: number, tile: NewTile, occupied: Set<string>) {
  for (let row = y; row < y + tile.height; row += 1) {
    for (let column = x; column < x + tile.width; column += 1) {
      if (occupied.has(`${column}:${row}`)) {
        return false;
      }
    }
  }

  return true;
}
