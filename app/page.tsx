import BuilderGrid from "@/components/BuilderGrid";
import Hero from "@/components/Hero";
import LinkedInRevealCta from "@/components/LinkedInRevealCta";
import SubmitTileForm from "@/components/SubmitTileForm";
import { getApprovedTiles } from "@/lib/google-sheets";

export const dynamic = "force-dynamic";

export default async function Home() {
  const initialTiles = await getApprovedTiles();

  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] text-zinc-50">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_15%_15%,rgba(0,255,171,.18),transparent_28%),radial-gradient(circle_at_85%_10%,rgba(255,0,200,.18),transparent_26%),linear-gradient(135deg,#080808,#111,#080808)]" />
      <Hero />
      <section
        id="grid"
        className="mx-auto grid w-full max-w-7xl gap-6 px-4 pb-16 pt-4 md:grid-cols-[minmax(0,1fr)_380px] md:px-6 lg:px-8"
      >
        <BuilderGrid initialTiles={initialTiles} />
        <SubmitTileForm />
      </section>
      <LinkedInRevealCta />
    </main>
  );
}
