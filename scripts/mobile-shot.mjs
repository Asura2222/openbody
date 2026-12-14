/**
 * Mobile screenshot harness for local QA. Launches headless Chrome and uses
 * CDP device emulation so the CSS viewport is actually 390 px wide (Chrome's
 * --window-size clamps at 500 on macOS).
 *
 * Usage: node scripts/mobile-shot.mjs [url] [width] [height] [theme]
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const CHROME =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const url = process.argv[2] ?? "http://localhost:3000/";
const width = Number(process.argv[3] ?? 390);
const height = Number(process.argv[4] ?? 844);
const theme = process.argv[5] ?? "light";
const port = 9223;
const out = `/private/var/folders/dd/wj2jl04s2w741qzsbjzmvwc80000gn/T/opencode/openbody-${width}${theme}-${Date.now()}.png`;

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=/private/var/folders/dd/wj2jl04s2w741qzsbjzmvwc80000gn/T/opencode/chrome-qa-${Date.now()}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

let messageId = 0;
const pending = new Map();

function send(method, params = {}) {
  const id = ++messageId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
  });
}

let ws;
try {
  let version;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      version = await fetch(`http://127.0.0.1:${port}/json/version`).then((r) =>
        r.json(),
      );
      break;
    } catch {
      await sleep(200);
    }
  }
  if (!version) throw new Error("Chrome debugging endpoint did not start.");

  const target = await fetch(
    `http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`,
    { method: "PUT" },
  ).then((r) => r.json());

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve);
    ws.addEventListener("error", reject);
  });
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const entry = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message));
      else entry.resolve(message.result);
    }
  });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-color-scheme", value: theme }],
  });
  await send("Page.navigate", { url });
  await sleep(4500);

  const runtime = await send("Runtime.evaluate", {
    expression:
      "({ innerWidth, innerHeight, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight, theme: document.documentElement.dataset.theme, path: location.pathname, nav: [...document.querySelectorAll('nav')].map(n => ({ cls: n.className, display: getComputedStyle(n).display })) })",
    returnByValue: true,
  });
  console.log(JSON.stringify(runtime.result.value));

  const content = await send("Page.getLayoutMetrics");
  const size = content.cssContentSize;
  const shot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: {
      x: 0,
      y: 0,
      width,
      height: Math.min(Math.ceil(size.height), 2800),
      scale: 1,
    },
  });
  writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log(out);
} finally {
  try {
    ws?.close();
  } catch {}
  chrome.kill("SIGKILL");
}
