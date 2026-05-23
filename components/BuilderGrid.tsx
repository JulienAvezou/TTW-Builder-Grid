"use client";

import { useEffect, useMemo, useState } from "react";
import TileCard from "@/components/TileCard";
import type { Tile } from "@/types/tile";

type BuilderGridProps = {
  initialTiles: Tile[];
};

export default function BuilderGrid({ initialTiles }: BuilderGridProps) {
  const [tiles, setTiles] = useState(initialTiles);

  const dimensions = useMemo(() => {
    const maxX = tiles.reduce((max, tile) => Math.max(max, tile.x + tile.width), 18);
    const maxY = tiles.reduce((max, tile) => Math.max(max, tile.y + tile.height), 18);

    return {
      columns: Math.max(18, maxX + 2),
      rows: Math.max(18, maxY + 2),
    };
  }, [tiles]);

  useEffect(() => {
    window.builderGridAddTile = (tile: Tile) => {
      setTiles((currentTiles) => [tile, ...currentTiles]);
    };

    return () => {
      delete window.builderGridAddTile;
    };
  }, []);

  return (
    <section
      aria-label="Live Builder Grid"
      className="relative min-h-[560px] overflow-hidden border-2 border-zinc-700 bg-black shadow-[0_0_0_1px_rgba(255,255,255,.08),0_24px_80px_rgba(0,0,0,.45)]"
    >
      <div className="flex items-center justify-between border-b-2 border-zinc-800 bg-[#151515] px-3 py-2 font-mono text-xs uppercase tracking-[.16em] text-zinc-300">
        <span>builder-grid://live-wall</span>
        <span>{tiles.length} tiles</span>
      </div>
      <div className="h-[68vh] min-h-[520px] overflow-auto p-3">
        <div
          className="relative grid origin-top-left gap-1 bg-[linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[length:28px_28px] p-1"
          style={{
            gridTemplateColumns: `repeat(${dimensions.columns}, minmax(24px, 1fr))`,
            gridTemplateRows: `repeat(${dimensions.rows}, 24px)`,
            minWidth: `${dimensions.columns * 28}px`,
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

declare global {
  interface Window {
    builderGridAddTile?: (tile: Tile) => void;
  }
}
