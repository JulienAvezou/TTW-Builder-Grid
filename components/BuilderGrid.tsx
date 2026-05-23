"use client";

import { useMemo } from "react";
import TileCard from "@/components/TileCard";
import type { Tile } from "@/types/tile";

const rarityLegend = [
  { label: "tiny", chance: "50%" },
  { label: "small", chance: "30%" },
  { label: "medium", chance: "14%" },
  { label: "large", chance: "5%" },
  { label: "legendary", chance: "1%" },
];

type BuilderGridProps = {
  tiles: Tile[];
};

export default function BuilderGrid({ tiles }: BuilderGridProps) {
  const dimensions = useMemo(() => {
    const maxX = tiles.reduce((max, tile) => Math.max(max, tile.x + tile.width), 18);
    const maxY = tiles.reduce((max, tile) => Math.max(max, tile.y + tile.height), 18);

    return {
      columns: Math.max(18, maxX + 2),
      rows: Math.max(18, maxY + 2),
    };
  }, [tiles]);

  const recentTiles = useMemo(
    () =>
      [...tiles]
        .sort(
          (left, right) =>
            new Date(right.created_at).getTime() - new Date(left.created_at).getTime(),
        )
        .slice(0, 5),
    [tiles],
  );

  return (
    <section
      aria-label="Live Builder Grid"
      className="relative min-h-[560px] overflow-hidden border-2 border-zinc-700 bg-black shadow-[0_0_0_1px_rgba(255,255,255,.08),0_24px_80px_rgba(0,0,0,.45)]"
    >
      <div className="border-b-2 border-zinc-800 bg-[#151515] px-3 py-2 font-mono text-xs uppercase tracking-[.16em] text-zinc-300">
        <div className="flex items-center justify-between gap-3">
          <span>builder-grid://live-wall</span>
          <span>{tiles.length} tiles</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] tracking-[.12em]">
          {rarityLegend.map((rarity) => (
            <span
              key={rarity.label}
              className="border border-zinc-700 bg-black px-2 py-1 text-zinc-400"
            >
              {rarity.label} {rarity.chance}
            </span>
          ))}
        </div>
      </div>
      <div className="border-b border-zinc-800 bg-black/80 px-3 py-2">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">
          recently claimed
        </div>
        {recentTiles.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {recentTiles.map((tile) => (
              <div
                key={tile.id}
                className="flex min-w-44 items-center gap-2 border border-zinc-800 bg-[#101010] px-2 py-1.5"
              >
                <span
                  className="h-3 w-3 shrink-0 border border-white/40"
                  style={{ backgroundColor: tile.color }}
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-black uppercase text-white">
                    {tile.company_name}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[.12em] text-zinc-500">
                    {tile.tag || tile.rarity}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="font-mono text-xs uppercase tracking-[.12em] text-zinc-500">
            no claims yet
          </p>
        )}
      </div>
      <div className="h-[68vh] min-h-[520px] overflow-scroll overscroll-contain p-3 [scrollbar-color:#00ffa3_#111] [scrollbar-width:thin]">
        <div
          className="relative grid origin-top-left gap-1 bg-[linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[length:28px_28px] p-1"
          style={{
            gridTemplateColumns: `repeat(${dimensions.columns}, minmax(24px, 1fr))`,
            gridTemplateRows: `repeat(${dimensions.rows}, 24px)`,
            minWidth: `${Math.max(dimensions.columns * 28, 1180)}px`,
            minHeight: `${Math.max(dimensions.rows * 28, 820)}px`,
          }}
        >
          {tiles.map((tile) => (
            <TileCard key={tile.id} tile={tile} />
          ))}
          {tiles.length === 0 ? (
            <div className="col-span-full row-span-full grid min-h-[440px] place-items-center border border-dashed border-zinc-700 bg-black/70 p-8 text-center">
              <div>
                <p className="font-mono text-2xl font-black uppercase text-white">
                  The grid is waiting.
                </p>
                <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">
                  Submit the first builder tile. When Google Sheets is connected,
                  approved tiles persist here after refresh.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
