"use client";

import { FormEvent, useState } from "react";
import { Check, Clipboard, Linkedin, Loader2, Share2 } from "lucide-react";
import type { Tile, TileSubmission, TileTag } from "@/types/tile";

const tags: TileTag[] = [
  "",
  "AI",
  "SaaS",
  "DevTools",
  "Fintech",
  "Design",
  "Hiring",
  "Open Source",
  "Founder",
  "Other",
];

const initialForm: TileSubmission = {
  name: "",
  company_name: "",
  website_url: "",
  profile_url: "",
  building: "",
  tag: "",
  nickname: "",
};

type SubmitTileFormProps = {
  onTileCreated: (tile: Tile) => void;
};

export default function SubmitTileForm({ onTileCreated }: SubmitTileFormProps) {
  const [form, setForm] = useState<TileSubmission>(initialForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const [createdTile, setCreatedTile] = useState<Tile | null>(null);
  const [copied, setCopied] = useState(false);

  function updateField<K extends keyof TileSubmission>(key: K, value: TileSubmission[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submitTile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    const response = await fetch("/api/tiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = (await response.json()) as { tile?: Tile; error?: string };

    if (!response.ok || !data.tile) {
      setStatus("error");
      setMessage(data.error ?? "Something went sideways. Try again.");
      return;
    }

    setCreatedTile(data.tile);
    setStatus("success");
    setMessage(`You claimed a ${data.tile.rarity} tile on the Builder Grid.`);
    setForm(initialForm);
    onTileCreated(data.tile);
  }

  async function copyShareText() {
    if (!createdTile) {
      return;
    }

    await navigator.clipboard.writeText(buildShareText(createdTile));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <aside
      id="claim"
      className="h-max border-2 border-white bg-[#f7f2a1] text-black shadow-[10px_10px_0_#00ffa3]"
    >
      <div className="border-b-2 border-black bg-[#ff4ecd] px-4 py-3 font-mono text-sm font-black uppercase tracking-[.16em]">
        claim.exe
      </div>
      <div className="space-y-5 p-4">
        <div>
          <h2 className="font-mono text-2xl font-black uppercase leading-none">
            Add your company tile
          </h2>
          <p className="mt-3 text-sm leading-6">
            Drop your details and roll for a tile. Bigger blocks are rare, but
            every builder gets a place on the wall.
          </p>
        </div>

        <form className="space-y-3" onSubmit={submitTile}>
          <input
            type="text"
            name="nickname"
            tabIndex={-1}
            autoComplete="off"
            value={form.nickname}
            onChange={(event) => updateField("nickname", event.target.value)}
            className="hidden"
            aria-hidden="true"
          />
          <TextField
            id="claim-name"
            label="Name"
            required
            value={form.name}
            onChange={(value) => updateField("name", value)}
          />
          <TextField
            label="Company name"
            required
            value={form.company_name}
            onChange={(value) => updateField("company_name", value)}
          />
          <TextField
            label="Company website"
            required
            inputMode="url"
            value={form.website_url}
            onChange={(value) => updateField("website_url", value)}
          />
          <TextField
            label="LinkedIn / profile"
            inputMode="url"
            value={form.profile_url}
            onChange={(value) => updateField("profile_url", value)}
          />
          <label className="block">
            <span className="font-mono text-xs font-black uppercase tracking-[.14em]">
              What are you building?
            </span>
            <textarea
              value={form.building}
              onChange={(event) => updateField("building", event.target.value)}
              rows={3}
              maxLength={220}
              className="mt-1 w-full resize-none border-2 border-black bg-white px-3 py-2 text-sm outline-none transition focus:translate-x-[-2px] focus:translate-y-[-2px] focus:shadow-[4px_4px_0_#000]"
            />
          </label>
          <label className="block">
            <span className="font-mono text-xs font-black uppercase tracking-[.14em]">
              Category
            </span>
            <select
              value={form.tag}
              onChange={(event) => updateField("tag", event.target.value as TileTag)}
              className="mt-1 w-full border-2 border-black bg-white px-3 py-2 text-sm outline-none transition focus:translate-x-[-2px] focus:translate-y-[-2px] focus:shadow-[4px_4px_0_#000]"
            >
              {tags.map((tag) => (
                <option key={tag || "blank"} value={tag}>
                  {tag || "Pick a tag"}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={status === "submitting"}
            className="flex w-full items-center justify-center gap-2 border-2 border-black bg-[#00ffa3] px-4 py-3 font-mono text-sm font-black uppercase transition hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "submitting" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            Claim tile
          </button>
        </form>

        {message ? (
          <div
            className={`border-2 px-3 py-3 text-sm ${
              status === "error"
                ? "border-red-700 bg-red-100 text-red-950"
                : "border-black bg-white"
            }`}
          >
            <p className="font-mono font-black uppercase">{message}</p>
            {createdTile ? (
              <div className="mt-3 flex flex-col gap-2">
                <p className="text-sm leading-5">{buildShareText(createdTile)}</p>
                <button
                  type="button"
                  onClick={copyShareText}
                  className="inline-flex items-center justify-center gap-2 border-2 border-black bg-black px-3 py-2 font-mono text-xs font-black uppercase text-white transition hover:-translate-y-1"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy share text"}
                </button>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    typeof window !== "undefined" ? window.location.href : "",
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 border-2 border-black bg-[#0a66c2] px-3 py-2 font-mono text-xs font-black uppercase text-white transition hover:-translate-y-1"
                >
                  <Linkedin className="h-4 w-4" />
                  Share
                </a>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}

function buildShareText(tile: Tile) {
  return `I just claimed a ${tile.rarity} tile for ${tile.company_name} on the Toronto Tech Week Builder Grid — a living internet wall of builders, startups, and projects.`;
}

type TextFieldProps = {
  id?: string;
  label: string;
  value: string;
  required?: boolean;
  inputMode?: "text" | "url";
  onChange: (value: string) => void;
};

function TextField({
  id,
  label,
  value,
  required,
  inputMode = "text",
  onChange,
}: TextFieldProps) {
  return (
    <label className="block">
      <span className="font-mono text-xs font-black uppercase tracking-[.14em]">
        {label}
      </span>
      <input
        id={id}
        required={required}
        value={value}
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full border-2 border-black bg-white px-3 py-2 text-sm outline-none transition focus:translate-x-[-2px] focus:translate-y-[-2px] focus:shadow-[4px_4px_0_#000]"
      />
    </label>
  );
}
