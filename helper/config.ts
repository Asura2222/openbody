import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

export interface SyncSummary {
  at: string;
  inserted: {
    daily: number;
    sleep: number;
    workouts: number;
  };
}

export interface HelperConfig {
  apiUrl: string;
  token: string;
  deviceName: string;
  pairedAt: string | null;
  lastSync?: SyncSummary | null;
}

export interface LoadedConfig {
  config: HelperConfig;
  exists: boolean;
  path: string;
}

const CONFIG_DIR = path.join(os.homedir(), ".config", "openbody");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");
const LEGACY_CONFIG_FILES = [
  path.join(os.homedir(), ".config", "oop", "config.json"),
  path.join(os.homedir(), ".config", "boop", "config.json"),
];

export const CONFIG_PATH = CONFIG_FILE;
export const LEGACY_CONFIG_PATH = LEGACY_CONFIG_FILES[0];

export function defaultConfig(): HelperConfig {
  return {
    apiUrl: process.env.OPENBODY_API_URL ?? "http://localhost:3000",
    token: process.env.OPENBODY_SYNC_TOKEN ?? "",
    deviceName: "OpenBody Strap",
    pairedAt: null,
  };
}

export async function ensureConfigDir(): Promise<void> {
  await fs.mkdir(CONFIG_DIR, { recursive: true, mode: 0o700 });
  await fs.chmod(CONFIG_DIR, 0o700).catch(() => undefined);
}

export async function loadConfig(): Promise<LoadedConfig> {
  const primary = await readConfigAt(CONFIG_PATH);
  if (primary) return primary;

  // Read a pre-rename config once, so an existing helper keeps working.
  // `install` then writes the same state to the new path.
  for (const legacyPath of LEGACY_CONFIG_FILES) {
    const legacy = await readConfigAt(legacyPath);
    if (legacy) return legacy;
  }

  return { config: defaultConfig(), exists: false, path: CONFIG_PATH };
}

async function readConfigAt(file: string): Promise<LoadedConfig | null> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return { config: normalize(JSON.parse(raw)), exists: true, path: file };
  } catch (error) {
    if (isNotFound(error)) return null;
    if (error instanceof SyntaxError) {
      throw new Error(
        `Config at ${file} is not valid JSON. Fix it, or delete it and run "pnpm helper install".`,
      );
    }
    throw new Error(`Could not read config at ${file}: ${message(error)}`);
  }
}

export async function saveConfig(config: HelperConfig): Promise<void> {
  await ensureConfigDir();

  const temp = `${CONFIG_PATH}.${process.pid}.tmp`;
  const json = `${JSON.stringify(config, null, 2)}\n`;

  try {
    await fs.writeFile(temp, json, { encoding: "utf8", mode: 0o600 });
    await fs.chmod(temp, 0o600);
    await fs.rename(temp, CONFIG_PATH);
    await fs.chmod(CONFIG_PATH, 0o600);
  } finally {
    await fs.rm(temp, { force: true }).catch(() => undefined);
  }
}

export function redactToken(token: string): string {
  const value = token.trim();
  if (!value) return "(not set)";
  if (value.length <= 8) return "•".repeat(value.length);
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

function normalize(raw: unknown): HelperConfig {
  const defaults = defaultConfig();
  if (!raw || typeof raw !== "object") return defaults;

  const value = raw as Partial<HelperConfig>;
  const lastSync = normalizeLastSync(value.lastSync);

  return {
    apiUrl:
      typeof value.apiUrl === "string" && value.apiUrl.trim()
        ? value.apiUrl.trim()
        : defaults.apiUrl,
    token:
      typeof value.token === "string" && value.token.trim()
        ? value.token.trim()
        : defaults.token,
    deviceName:
      typeof value.deviceName === "string" && value.deviceName.trim()
        ? value.deviceName.trim()
        : defaults.deviceName,
    pairedAt: typeof value.pairedAt === "string" && value.pairedAt ? value.pairedAt : null,
    ...(lastSync ? { lastSync } : {}),
  };
}

function normalizeLastSync(raw: unknown): SyncSummary | null {
  if (!raw || typeof raw !== "object") return null;

  const value = raw as Partial<SyncSummary>;
  if (typeof value.at !== "string" || !value.inserted || typeof value.inserted !== "object") {
    return null;
  }

  const inserted = value.inserted as Record<string, unknown>;
  return {
    at: value.at,
    inserted: {
      daily: count(inserted.daily),
      sleep: count(inserted.sleep),
      workouts: count(inserted.workouts),
    },
  };
}

function count(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.trunc(value)
    : 0;
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
