"use client";

import { useState } from "react";
import BuilderGrid from "@/components/BuilderGrid";
import SubmitTileForm from "@/components/SubmitTileForm";
import type { Tile } from "@/types/tile";

type BuilderExperienceProps = {
  initialTiles: Tile[];
};

export default function BuilderExperience({ initialTiles }: BuilderExperienceProps) {
  const [tiles, setTiles] = useState(initialTiles);

  function addTile(tile: Tile) {
    setTiles((currentTiles) => [tile, ...currentTiles]);
  }

  return (
    <section
      id="grid"
      className="mx-auto grid w-full max-w-7xl gap-6 px-4 pb-16 pt-4 md:grid-cols-[minmax(0,1fr)_380px] md:px-6 lg:px-8"
    >
      <BuilderGrid tiles={tiles} />
      <SubmitTileForm onTileCreated={addTile} />
    </section>
  );
}
