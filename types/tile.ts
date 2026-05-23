export type TileRarity = "tiny" | "small" | "medium" | "large" | "legendary";

export type TileTag =
  | "AI"
  | "SaaS"
  | "DevTools"
  | "Fintech"
  | "Design"
  | "Hiring"
  | "Open Source"
  | "Founder"
  | "Other"
  | "";

export type TileSubmission = {
  name: string;
  company_name: string;
  website_url: string;
  profile_url: string;
  building: string;
  tag: TileTag;
  nickname?: string;
};

export type Tile = TileSubmission & {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rarity: TileRarity;
  color: string;
  created_at: string;
  approved: boolean;
};

export type PlacedTile = Pick<Tile, "id" | "x" | "y" | "width" | "height">;
