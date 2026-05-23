"use client";

import { ArrowDownRight, Sparkles } from "lucide-react";

export default function Hero() {
  function focusClaimForm() {
    const input = document.getElementById("claim-name");
    const form = document.getElementById("claim");

    form?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => input?.focus(), 420);
  }

  return (
    <section className="relative mx-auto w-full max-w-7xl px-4 pb-8 pt-5 md:px-6 md:pt-7 lg:px-8">
      <div className="absolute inset-x-0 top-0 -z-10 h-full animate-slow-pan opacity-50 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="w-full">
        <div className="mb-5 inline-flex items-center gap-2 border border-[#00ffa3]/50 bg-black px-3 py-1.5 font-mono text-xs uppercase tracking-[.2em] text-[#00ffa3] shadow-pixel-glow">
          <Sparkles className="h-3.5 w-3.5" />
          Toronto Tech Week experiment
        </div>
        <h1 className="max-w-5xl font-mono text-5xl font-black leading-[.88] text-white sm:text-7xl md:text-8xl">
          Builder Grid
        </h1>
        <p className="mt-6 max-w-3xl text-xl leading-8 text-zinc-200 md:text-2xl">
          A living internet canvas of builders, startups, and projects from
          Toronto Tech Week.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={focusClaimForm}
            className="group inline-flex items-center justify-center gap-2 border-2 border-white bg-white px-5 py-3 font-mono text-sm font-black uppercase text-black transition hover:-translate-y-1 hover:bg-[#d7ff00]"
          >
            Claim your spot on the Builder Grid
            <ArrowDownRight className="h-4 w-4 transition group-hover:translate-x-1 group-hover:translate-y-1" />
          </button>
          <p className="font-mono text-xs uppercase tracking-[.18em] text-zinc-400">
            bigger tiles = more internet fame
          </p>
        </div>
      </div>
    </section>
  );
}
