import { google } from "googleapis";
import type { sheets_v4 } from "googleapis";
import type { Tile } from "@/types/tile";
import { sanitizeText } from "@/lib/validation";

const SHEET_NAME = "tiles";

const columns = [
  "id",
  "name",
  "company_name",
  "website_url",
  "profile_url",
  "building",
  "tag",
  "x",
  "y",
  "width",
  "height",
  "rarity",
  "color",
  "created_at",
  "approved",
] as const;

type ColumnName = (typeof columns)[number];

function hasGoogleSheetsConfig() {
  return Boolean(
    process.env.GOOGLE_CLIENT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY &&
      process.env.GOOGLE_SHEET_ID,
  );
}

function getPrivateKey() {
  return process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
}

async function getSheetsClient(): Promise<sheets_v4.Sheets> {
  if (!hasGoogleSheetsConfig()) {
    throw new Error("Google Sheets environment variables are not configured.");
  }

  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: getPrivateKey(),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

export async function getApprovedTiles() {
  const rows = await getAllTileRows();
  return rows.filter((tile) => tile.approved);
}

export async function getAllTileRows(): Promise<Tile[]> {
  if (!hasGoogleSheetsConfig()) {
    return [];
  }

  const sheets = await getSheetsClient();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: `${SHEET_NAME}!A:O`,
  });

  const values = response.data.values ?? [];
  if (values.length === 0) {
    return [];
  }

  const [headerRow, ...bodyRows] = values;
  const header = headerRow.map((cell) => String(cell).trim());
  const hasExpectedHeader = columns.every((column, index) => header[index] === column);
  const dataRows = hasExpectedHeader ? bodyRows : values;

  return dataRows.map(rowToTile).filter(Boolean) as Tile[];
}

export async function appendTileRow(tile: Tile) {
  const sheets = await getSheetsClient();
  await ensureHeaderRow(sheets);

  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: `${SHEET_NAME}!A:O`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [tileToRow(tile)],
    },
  });
}

async function ensureHeaderRow(sheets: sheets_v4.Sheets) {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: `${SHEET_NAME}!A1:O1`,
  });

  const currentHeader = response.data.values?.[0] ?? [];
  const matches = columns.every((column, index) => currentHeader[index] === column);

  if (!matches) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: `${SHEET_NAME}!A1:O1`,
      valueInputOption: "RAW",
      requestBody: {
        values: [[...columns]],
      },
    });
  }
}

function rowToTile(row: unknown[]): Tile | null {
  const record = columns.reduce<Record<ColumnName, string>>((accumulator, column, index) => {
    accumulator[column] = sanitizeText(row[index], column === "building" ? 220 : 140);
    return accumulator;
  }, {} as Record<ColumnName, string>);

  const x = Number(record.x);
  const y = Number(record.y);
  const width = Number(record.width);
  const height = Number(record.height);

  if (!record.id || !record.company_name || !Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }

  return {
    id: record.id,
    name: record.name,
    company_name: record.company_name,
    website_url: record.website_url,
    profile_url: record.profile_url,
    building: record.building,
    tag: record.tag as Tile["tag"],
    x,
    y,
    width,
    height,
    rarity: record.rarity as Tile["rarity"],
    color: record.color || "#00ffa3",
    created_at: record.created_at,
    approved: record.approved.toUpperCase() === "TRUE",
  };
}

function tileToRow(tile: Tile) {
  return columns.map((column) => {
    if (column === "approved") {
      return tile.approved ? "TRUE" : "FALSE";
    }

    return tile[column];
  });
}
