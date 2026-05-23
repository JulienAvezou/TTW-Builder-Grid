import { ArrowUpRight, Linkedin } from "lucide-react";

const linkedInUrl = "https://www.linkedin.com/in/julienavezou/";

export default function LinkedInRevealCta() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-6 lg:px-8">
      <div className="border-2 border-[#00ffa3]/70 bg-black/70 p-4 text-zinc-50 shadow-[8px_8px_0_rgba(255,78,205,.85)] backdrop-blur md:flex md:items-center md:justify-between md:gap-6 md:p-5">
        <div>
          <p className="font-mono text-xs font-black uppercase tracking-[.18em] text-[#00ffa3]">
            final grid reveal
          </p>
          <p className="mt-2 max-w-3xl text-base leading-7 text-zinc-200">
            Connect with Julien and get featured on the final grid reveal on
            LinkedIn at the end of Toronto Tech Week.
          </p>
        </div>
        <a
          href={linkedInUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center justify-center gap-2 border-2 border-white bg-white px-4 py-3 font-mono text-sm font-black uppercase text-black transition hover:-translate-y-1 hover:bg-[#0a66c2] hover:text-white md:mt-0"
        >
          <Linkedin className="h-4 w-4" />
          Connect with Julien
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
