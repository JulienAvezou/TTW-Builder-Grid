import type { TileSubmission, TileTag } from "@/types/tile";

const allowedTags: TileTag[] = [
  "AI",
  "SaaS",
  "DevTools",
  "Fintech",
  "Design",
  "Hiring",
  "Open Source",
  "Founder",
  "Other",
  "",
];

type ValidationResult =
  | { ok: true; data: TileSubmission }
  | { ok: false; error: string };

export function validateSubmission(input: Partial<TileSubmission>): ValidationResult {
  if (typeof input.nickname === "string" && input.nickname.trim()) {
    return { ok: false, error: "Please try again." };
  }

  const name = sanitizeText(input.name, 80);
  const companyName = sanitizeText(input.company_name, 100);
  const websiteUrl = normalizeUrl(input.website_url);
  const profileUrl = input.profile_url ? normalizeUrl(input.profile_url) : "";
  const building = sanitizeText(input.building, 220);
  const tag = allowedTags.includes(input.tag as TileTag) ? (input.tag as TileTag) : "";

  if (!name || !companyName || !websiteUrl) {
    return { ok: false, error: "Name, company, and website are required." };
  }

  if (!isSafeUrl(websiteUrl)) {
    return { ok: false, error: "Please enter a valid company website URL." };
  }

  if (profileUrl && !isSafeUrl(profileUrl)) {
    return { ok: false, error: "Please enter a valid profile URL." };
  }

  return {
    ok: true,
    data: {
      name,
      company_name: companyName,
      website_url: websiteUrl,
      profile_url: profileUrl,
      building,
      tag,
    },
  };
}

export function normalizeWebsiteHostname(value: string) {
  const normalizedUrl = normalizeUrl(value);

  try {
    return new URL(normalizedUrl).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function sanitizeText(value: unknown, maxLength = 160) {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function normalizeUrl(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function isSafeUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
