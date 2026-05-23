import { NextResponse } from "next/server";
import { appendTileRow, getAllTileRows, getApprovedTiles } from "@/lib/google-sheets";
import { pickTileColor, pickTileRarity, tileSizeForRarity } from "@/lib/rarity";
import { placeTile } from "@/lib/tile-placement";
import { validateSubmission } from "@/lib/validation";
import type { Tile, TileSubmission } from "@/types/tile";

export async function GET() {
  try {
    const tiles = await getApprovedTiles();
    return NextResponse.json({ tiles });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load tiles" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<TileSubmission>;
    const validation = validateSubmission(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const existingTiles = await getAllTileRows();
    const id = crypto.randomUUID();
    const rarity = pickTileRarity(id);
    const size = tileSizeForRarity(rarity);
    const placement = placeTile(existingTiles, {
      id,
      width: size.width,
      height: size.height,
    });

    const tile: Tile = {
      id,
      ...validation.data,
      x: placement.x,
      y: placement.y,
      width: size.width,
      height: size.height,
      rarity,
      color: pickTileColor(id, rarity),
      created_at: new Date().toISOString(),
      approved: true,
    };

    await appendTileRow(tile);

    return NextResponse.json({ tile }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to submit tile" },
      { status: 500 },
    );
  }
}
