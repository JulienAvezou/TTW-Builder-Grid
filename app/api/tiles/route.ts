import { NextResponse } from "next/server";
import { appendTileRow, getAllTileRows, getApprovedTiles } from "@/lib/google-sheets";
import { pickTileColor, pickTileRarity, tileSizeForRarity } from "@/lib/rarity";
import { placeTile } from "@/lib/tile-placement";
import { normalizeWebsiteHostname, validateSubmission } from "@/lib/validation";
import type { Tile, TileSubmission } from "@/types/tile";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_SUBMISSIONS = 5;

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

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

    if (isRateLimited(request)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again in a few minutes." },
        { status: 429 },
      );
    }

    const validation = validateSubmission(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const existingTiles = await getAllTileRows();
    const submittedHostname = normalizeWebsiteHostname(validation.data.website_url);
    const duplicateTile = existingTiles.find(
      (tile) => normalizeWebsiteHostname(tile.website_url) === submittedHostname,
    );

    if (duplicateTile) {
      return NextResponse.json(
        { error: "That company website is already on the Builder Grid." },
        { status: 409 },
      );
    }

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

function isRateLimited(request: Request) {
  const now = Date.now();
  const ip = getClientIp(request);
  const current = rateLimitStore.get(ip);

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (current.count >= RATE_LIMIT_MAX_SUBMISSIONS) {
    return true;
  }

  current.count += 1;
  return false;
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const cloudflareIp = request.headers.get("cf-connecting-ip");

  return (
    forwardedFor?.split(",")[0]?.trim() ||
    realIp ||
    cloudflareIp ||
    "unknown-client"
  );
}
