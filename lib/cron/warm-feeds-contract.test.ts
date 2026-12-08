import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

test("warm-feeds never imports or calls revalidateTag (Fluid CPU stampede guard)", () => {
  const src = readFileSync(join(root, "lib/cron/warm-feeds.ts"), "utf8");
  assert.equal(/from ["']next\/cache["']/.test(src), false);
  assert.equal(/\brevalidateTag\s*\(/.test(src), false);
  assert.match(src, /revalidated:\s*false/);
});

test("vercel.json does not schedule force-revalidate-feeds", () => {
  const raw = readFileSync(join(root, "vercel.json"), "utf8");
  const config = JSON.parse(raw) as { crons?: { path: string; schedule: string }[] };
  const paths = (config.crons ?? []).map((c) => c.path);
  assert.equal(paths.includes("/api/cron/force-revalidate-feeds"), false);
  assert.ok(paths.includes("/api/cron/revalidate-feeds"));
});
