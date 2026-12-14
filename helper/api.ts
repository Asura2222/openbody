import type { HelperConfig } from "./config.ts";
import type { CollectorSnapshot } from "./collector.ts";

const TIMEOUT_MS = 15_000;

export interface InsertedCounts {
  daily: number;
  sleep: number;
  workouts: number;
}

export interface IngestResult {
  inserted: InsertedCounts;
}

/**
 * POST a summary snapshot to the OpenBody app.
 *
 * Throws a readable error on network failure, timeout, or any non-2xx status.
 * The sync token is sent only in the Authorization header and is never logged.
 */
export async function postSnapshot(
  config: HelperConfig,
  payload: CollectorSnapshot,
): Promise<IngestResult> {
  const base = safeApiUrl(config.apiUrl);
  const url = `${base.replace(/\/+$/, "")}/api/ingest`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.token}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        ...payload,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new Error(
      `Could not reach ${url}: ${describeFetchError(error)}\nIs the OpenBody app running at ${config.apiUrl}?`,
    );
  }

  if (!response.ok) {
    const detail = await readErrorDetail(response);
    const status = response.statusText
      ? `${response.status} ${response.statusText}`
      : String(response.status);
    const hint =
      response.status === 401
        ? " The sync token was rejected; check the token in the helper config."
        : "";

    throw new Error(
      `Sync failed with HTTP ${status} from ${url}.${hint}${detail ? ` ${detail}` : ""}`,
    );
  }

  const body = (await response.json().catch(() => null)) as Partial<IngestResult> | null;
  const inserted = body?.inserted;

  if (!inserted || typeof inserted !== "object") {
    throw new Error(`Sync reached ${url}, but the response did not include an inserted count.`);
  }

  return {
    inserted: {
      daily: asCount(inserted.daily),
      sleep: asCount(inserted.sleep),
      workouts: asCount(inserted.workouts),
    },
  };
}

function describeFetchError(error: unknown): string {
  const name = errorName(error);
  if (name === "TimeoutError" || name === "AbortError") {
    return `The request timed out after ${TIMEOUT_MS / 1000} seconds.`;
  }

  if (error instanceof Error) {
    const cause = (error as { cause?: unknown }).cause;
    if (cause instanceof Error && cause.message) return cause.message;
    return error.message;
  }

  return String(error);
}

/** Keep the helper from sending its sync token over plain HTTP to a remote host. */
function safeApiUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid API URL in the helper config: ${value}`);
  }
  if (url.username || url.password) {
    throw new Error("The helper config API URL must not contain credentials.");
  }
  const local =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "[::1]";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && local)) {
    throw new Error(
      "The helper config API URL must use HTTPS (HTTP is allowed only for localhost).",
    );
  }
  return url.toString();
}

function errorName(error: unknown): string | null {
  if (
    typeof error !== "object" ||
    error === null ||
    !("name" in error) ||
    typeof (error as { name?: unknown }).name !== "string"
  ) {
    return null;
  }

  return (error as { name: string }).name;
}

async function readErrorDetail(response: Response): Promise<string> {
  try {
    const text = (await response.text()).trim();
    if (!text) return "";

    try {
      const body = JSON.parse(text) as { error?: unknown };
      if (typeof body.error === "string") return `(${body.error})`;
    } catch {
      // Not JSON; fall through to the trimmed body.
    }

    return text.length > 300 ? `${text.slice(0, 300)}…` : text;
  } catch {
    return "";
  }
}

function asCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.trunc(value)
    : 0;
}
