import BuilderExperience from "@/components/BuilderExperience";
import Hero from "@/components/Hero";
import LinkedInRevealCta from "@/components/LinkedInRevealCta";
import { getApprovedTiles } from "@/lib/google-sheets";

export const dynamic = "force-dynamic";

export default async function Home() {
  const initialTiles = await getApprovedTiles();

  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] text-zinc-50">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_15%_15%,rgba(0,255,171,.18),transparent_28%),radial-gradient(circle_at_85%_10%,rgba(255,0,200,.18),transparent_26%),linear-gradient(135deg,#080808,#111,#080808)]" />
      <Hero />
      <BuilderExperience initialTiles={initialTiles} />
      <LinkedInRevealCta />
    </main>
  );
}
