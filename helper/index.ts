#!/usr/bin/env node
import { postSnapshot, type InsertedCounts } from "./api";
import {
  CONFIG_PATH,
  defaultConfig,
  loadConfig,
  redactToken,
  saveConfig,
  type HelperConfig,
} from "./config";
import { MockCollector, type Collector } from "./collector";

const SYNC_INTERVAL_MS = 15 * 60 * 1000;

// Swap this for the BLE collector once it lands. The commands below only
// depend on the Collector interface, never on how data is collected.
const collector: Collector = new MockCollector();

async function main(): Promise<void> {
  const command = process.argv[2] ?? "help";

  switch (command) {
    case "install":
      await install();
      break;
    case "pair":
      await pair();
      break;
    case "sync":
      await sync();
      break;
    case "status":
      await status();
      break;
    case "start":
      await start();
      break;
    case "help":
    case "--help":
    case "-h":
      usage();
      break;
    default:
      console.error(`Unknown command: ${command}`);
      console.error("");
      usage();
      process.exitCode = 1;
  }
}

async function install(): Promise<void> {
  const existing = await loadConfig();

  if (existing.exists) {
    // Keep device state, but pick up a new API URL or sync token from the
    // environment so a rotated token does not require a manual edit.
    await saveConfig({
      ...existing.config,
      apiUrl: process.env.OPENBODY_API_URL ?? existing.config.apiUrl,
      token: process.env.OPENBODY_SYNC_TOKEN ?? existing.config.token,
      deviceName:
        existing.config.deviceName === "Boop Strap" ||
        existing.config.deviceName === "OOP Strap"
          ? "OpenBody Strap"
          : existing.config.deviceName,
    });
    console.log("OpenBody Helper updated.");
    console.log(`Config: ${CONFIG_PATH} (mode 0600)`);
  } else {
    await saveConfig(defaultConfig());
    console.log("OpenBody Helper installed.");
    console.log(`Config: ${CONFIG_PATH} (mode 0600)`);
  }

  console.log("");
  console.log("Next steps:");
  console.log("  1. Pair your strap:   pnpm helper pair");
  console.log("  2. Send a first sync: pnpm helper sync");
  console.log("  3. Keep it fresh:     pnpm helper start");

  const installed = await loadConfig();
  if (!installed.config.token) {
    console.log("");
    console.log(
      "No sync token set. Export OPENBODY_SYNC_TOKEN before installing, then run `pnpm helper install` again.",
    );
  }
}

async function pair(): Promise<void> {
  const { config, exists, path } = await loadConfig();
  if (!exists) throw missingConfig(path);

  const deviceName = await collector.pair();
  await saveConfig({
    ...config,
    deviceName,
    pairedAt: new Date().toISOString(),
  });

  console.log(`Paired with ${deviceName}`);
}

async function sync(): Promise<void> {
  const { config, exists, path } = await loadConfig();
  if (!exists) throw missingConfig(path);

  const inserted = await collectAndSync(config);
  console.log(JSON.stringify({ inserted }));
  await recordSync(config, inserted);
}

async function status(): Promise<void> {
  const { config, exists, path } = await loadConfig();

  console.log("OpenBody Helper");
  console.log(`Config: ${path}${exists ? "" : " (not found)"}`);
  console.log(`Device: ${config.deviceName}`);
  console.log(`API: ${config.apiUrl}`);
  console.log(`Token: ${exists ? redactToken(config.token) : "(not set)"}`);
  console.log(`Paired: ${config.pairedAt ? "yes" : "no"}`);
  if (config.pairedAt) console.log(`Paired at: ${config.pairedAt}`);

  if (config.lastSync) {
    const { at, inserted } = config.lastSync;
    console.log(
      `Last sync: ${at} (daily ${inserted.daily}, sleep ${inserted.sleep}, workouts ${inserted.workouts})`,
    );
  } else {
    console.log("Last sync: never");
  }

  if (!exists) {
    console.log(`Run "pnpm helper install" to create the config.`);
  }
}

async function start(): Promise<void> {
  const { config, exists, path } = await loadConfig();
  if (!exists) throw missingConfig(path);

  let timer: ReturnType<typeof setInterval> | undefined;
  let running = false;
  let stopping = false;

  const stop = (): void => {
    if (stopping) return;
    stopping = true;
    if (timer) clearInterval(timer);
    console.log("\nStopped OpenBody Helper.");
    process.exit(0);
  };

  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);

  const tick = async (): Promise<void> => {
    if (stopping || running) return;
    running = true;
    const at = new Date().toISOString();

    try {
      const inserted = await collectAndSync(config);
      console.log(
        `[${at}] Synced: daily ${inserted.daily}, sleep ${inserted.sleep}, workouts ${inserted.workouts}`,
      );
      await recordSync(config, inserted, at);
    } catch (error) {
      console.error(`[${at}] Sync failed: ${message(error)}`);
    } finally {
      running = false;
    }
  };

  console.log("Syncing every 15 minutes. Press Ctrl+C to stop.");
  await tick();

  if (stopping) return;
  timer = setInterval(() => {
    void tick();
  }, SYNC_INTERVAL_MS);
}

async function collectAndSync(config: HelperConfig): Promise<InsertedCounts> {
  const payload = await collector.snapshot();
  const { inserted } = await postSnapshot(config, payload);
  return inserted;
}

async function recordSync(
  config: HelperConfig,
  inserted: InsertedCounts,
  at = new Date().toISOString(),
): Promise<void> {
  try {
    await saveConfig({
      ...config,
      lastSync: { at, inserted },
    });
  } catch (error) {
    console.warn(`Synced, but could not store the last-sync time: ${message(error)}`);
  }
}

function missingConfig(path: string): Error {
  return new Error(`No config found at ${path}.\nRun "pnpm helper install" first.`);
}

function usage(): void {
  console.log("OpenBody Helper — the collector for your OpenBody Strap");
  console.log("");
  console.log("Usage:");
  console.log("  pnpm helper <command>");
  console.log("");
  console.log("Commands:");
  console.log("  install  Write ~/.config/openbody/config.json with safe defaults");
  console.log("  pair     Pair your strap");
  console.log("  sync     Collect a snapshot and send it to the OpenBody app");
  console.log("  status   Show config, pairing, and last sync");
  console.log("  start    Sync every 15 minutes until Ctrl+C");
  console.log("");
  console.log("Environment (read when the config is first created):");
  console.log("  OPENBODY_API_URL     OpenBody app URL (default: http://localhost:3000)");
  console.log("  OPENBODY_SYNC_TOKEN  Sync token (required; no default)");
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

main().catch((error: unknown) => {
  console.error(message(error));
  process.exitCode = 1;
});
