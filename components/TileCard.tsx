"use client";

import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { ExternalLink, Star, X } from "lucide-react";
import type { Tile } from "@/types/tile";

type TileCardProps = {
  tile: Tile;
};

export default function TileCard({ tile }: TileCardProps) {
  const tileRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [desktopPosition, setDesktopPosition] = useState<DesktopPosition | null>(null);
  const isLegendary = tile.rarity === "legendary";
  const isLarge = tile.rarity === "large";
  const showLabel = tile.width >= 2 || tile.height >= 2;
  const websiteHost = getWebsiteHost(tile.website_url);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    function updatePosition() {
      const rect = tileRef.current?.getBoundingClientRect();
      if (!rect) {
        return;
      }

      const popoverWidth = 288;
      const popoverHeightEstimate = 210;
      const margin = 16;
      const left = Math.min(
        Math.max(rect.left + rect.width / 2, popoverWidth / 2 + margin),
        window.innerWidth - popoverWidth / 2 - margin,
      );
      const shouldPlaceAbove =
        rect.bottom + popoverHeightEstimate + margin > window.innerHeight;

      setDesktopPosition({
        left,
        top: shouldPlaceAbove ? rect.top - 10 : rect.bottom + 10,
        placement: shouldPlaceAbove ? "above" : "below",
      });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen((current) => !current);
    }
  }

  return (
    <div
      ref={tileRef}
      role="button"
      tabIndex={0}
      onClick={() => setOpen((current) => !current)}
      onKeyDown={onKeyDown}
      className={clsx(
        "group relative isolate flex animate-tile-pop cursor-pointer overflow-visible border bg-zinc-950 p-1 text-left outline-none transition duration-200 hover:z-20 hover:-translate-y-1 hover:scale-[1.03] focus:z-20 focus:-translate-y-1 focus:scale-[1.03]",
        tile.rarity === "tiny" && "border-white/15",
        tile.rarity === "small" && "border-white/35",
        tile.rarity === "medium" && "border-2 border-white/60",
        isLarge && "border-2 border-white shadow-pixel-glow",
        isLegendary && "border-2 border-white shadow-legendary",
      )}
      style={{
        gridColumn: `${tile.x + 1} / span ${tile.width}`,
        gridRow: `${tile.y + 1} / span ${tile.height}`,
        background:
          isLegendary
            ? `linear-gradient(115deg, ${tile.color}, #ff00e5, #00ffd5, ${tile.color})`
            : tile.color,
        backgroundSize: isLegendary ? "200% 200%" : undefined,
      }}
    >
      <div
        className={clsx(
          "absolute inset-0 opacity-0 transition group-hover:opacity-100",
          isLegendary ? "animate-legendary-shine bg-white/25" : "bg-white/20",
        )}
      />
      <div className="absolute inset-0 mix-blend-overlay [background-image:linear-gradient(135deg,rgba(0,0,0,.18)_25%,transparent_25%,transparent_50%,rgba(0,0,0,.18)_50%,rgba(0,0,0,.18)_75%,transparent_75%,transparent)] [background-size:8px_8px]" />
      {showLabel ? (
        <div className="relative mt-auto min-w-0 bg-black/70 px-1.5 py-1 font-mono text-[10px] font-black uppercase leading-tight text-white backdrop-blur-sm">
          <span className="line-clamp-2 break-words">{tile.company_name}</span>
        </div>
      ) : null}
      {isLegendary ? (
        <span className="absolute right-1 top-1 rounded-full bg-black/80 p-1 text-[#ffd60a]">
          <Star className="h-3 w-3 fill-current" />
        </span>
      ) : null}
      <div
        className="absolute left-1/2 top-full z-30 mt-2 hidden w-72 -translate-x-1/2 border-2 border-white bg-black p-3 text-white shadow-legendary md:group-hover:block md:group-focus:block"
        onClick={(event) => event.stopPropagation()}
      >
        <TileDetails
          tile={tile}
          websiteHost={websiteHost}
          open={open}
          onClose={() => setOpen(false)}
        />
      </div>
      {mounted && open
        ? createPortal(
            <>
              <div
                className="fixed inset-0 z-[100] md:hidden"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                }}
              >
                <div className="absolute inset-0 bg-black/75" />
                <div
                  className="absolute inset-x-0 bottom-0 max-h-[72vh] overflow-y-auto border-t-2 border-white bg-black p-5 text-white shadow-legendary"
                  onClick={(event) => event.stopPropagation()}
                >
                  <TileDetails
                    tile={tile}
                    websiteHost={websiteHost}
                    open={open}
                    onClose={() => setOpen(false)}
                  />
                </div>
              </div>
              {desktopPosition ? (
                <div
                  className="fixed z-[100] hidden w-72 border-2 border-white bg-black p-3 text-white shadow-legendary md:block"
                  style={{
                    left: desktopPosition.left,
                    top: desktopPosition.top,
                    transform:
                      desktopPosition.placement === "above"
                        ? "translate(-50%, -100%)"
                        : "translateX(-50%)",
                  }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <TileDetails
                    tile={tile}
                    websiteHost={websiteHost}
                    open={open}
                    onClose={() => setOpen(false)}
                  />
                </div>
              ) : null}
            </>,
            document.body,
          )
        : null}
    </div>
  );
}

type DesktopPosition = {
  left: number;
  top: number;
  placement: "above" | "below";
};

type TileDetailsProps = {
  tile: Tile;
  websiteHost: string;
  open: boolean;
  onClose: () => void;
};

function TileDetails({ tile, websiteHost, open, onClose }: TileDetailsProps) {
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[.14em] text-zinc-400">
        <span>{tile.rarity}</span>
        <button
          type="button"
          aria-label="Close tile details"
          className={clsx("pointer-events-auto", open ? "block" : "hidden")}
          onClick={onClose}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="font-mono text-base font-black uppercase leading-tight">
        {tile.company_name}
      </p>
      <p className="mt-1 text-sm text-zinc-300">{tile.name}</p>
      <a
        href={tile.website_url}
        target="_blank"
        rel="noreferrer"
        className="pointer-events-auto mt-2 inline-flex max-w-full items-center gap-1 break-all font-mono text-xs uppercase text-[#00ffa3] underline decoration-dotted underline-offset-4"
      >
        {websiteHost}
        <ExternalLink className="h-3 w-3 shrink-0" />
      </a>
      {tile.building ? (
        <p className="mt-3 text-sm leading-5 text-zinc-100">{tile.building}</p>
      ) : null}
      {tile.tag ? (
        <span className="mt-3 inline-flex border border-zinc-600 px-2 py-1 font-mono text-[10px] uppercase tracking-[.12em] text-zinc-300">
          {tile.tag}
        </span>
      ) : null}
    </>
  );
}

function getWebsiteHost(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}
