# Builder Grid

A production-ready MVP for a Toronto Tech Week networking experiment: a living, expanding internet canvas of builders, startups, and projects.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Google Sheets API as lightweight storage
- Vercel deployment

## Local Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000`.

Without Google Sheets environment variables, the homepage still loads with an empty grid. Submissions require the Google Sheets variables below.

## Environment Variables

```bash
GOOGLE_CLIENT_EMAIL=builder-grid@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID=your_google_sheet_id
```

## Google Sheets Setup

1. Create a Google Cloud project.
2. Enable the Google Sheets API.
3. Create a service account.
4. Create a JSON key for the service account.
5. Copy `client_email` to `GOOGLE_CLIENT_EMAIL`.
6. Copy `private_key` to `GOOGLE_PRIVATE_KEY`, preserving newline escapes as `\n`.
7. Create a Google Sheet and add a tab named `tiles`.
8. Share the sheet with the service account email as Editor.
9. Copy the Sheet ID from the URL into `GOOGLE_SHEET_ID`.

The app will maintain this header row in the `tiles` tab:

```text
id, name, company_name, website_url, profile_url, building, tag, x, y, width, height, rarity, color, created_at, approved
```

Only rows where `approved` is `TRUE` render on the public grid. New submissions default to `TRUE` so the MVP feels live; change a row to `FALSE` for manual moderation.

## Placement Logic

`lib/tile-placement.ts` builds an occupancy matrix from existing tiles, generates deterministic candidate positions from the new tile id, and chooses the first non-overlapping spot. If the current bounds are full, it expands the grid and retries.

Rarity sizes:

- `tiny`: 1x1
- `small`: 2x2
- `medium`: 3x3
- `large`: 5x5
- `legendary`: 8x8

## API

`GET /api/tiles`

Returns approved tiles.

`POST /api/tiles`

Validates and sanitizes a submission, calculates rarity and placement, appends a row to Google Sheets, and returns the created tile.

## Deploy To Vercel

1. Push this repo to GitHub.
2. Import it into Vercel.
3. Add the three Google environment variables in Vercel Project Settings.
4. Deploy.

The app uses server-side API routes and service account authentication. No database, auth system, realtime service, or moderation dashboard is required.
