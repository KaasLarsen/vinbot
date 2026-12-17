import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

test("middleware edge-blocks /api/img without Function path (referer guard)", () => {
  const src = readFileSync(join(root, "middleware.ts"), "utf8");
  assert.match(src, /shouldBlockImgAtEdge/);
  assert.match(src, /\/api\/img/);
  assert.match(src, /status:\s*403/);
  assert.match(src, /matcher:\s*\[[\s\S]*"\/api\/img"/);
});

test("robots disallows /api/", () => {
  const src = readFileSync(join(root, "app/robots.ts"), "utf8");
  assert.match(src, /disallow:\s*\[["']\/api\/["']\]/);
});

test("vercel.json WAF includes seekport/blexbot/sogou with scraper deny", () => {
  const raw = readFileSync(join(root, "vercel.json"), "utf8");
  const config = JSON.parse(raw) as {
    routes?: { has?: { value?: { re?: string } }[]; mitigate?: { action?: string } }[];
  };
  const deny = config.routes?.find((r) => r.mitigate?.action === "deny");
  const re = deny?.has?.[0]?.value?.re ?? "";
  assert.match(re, /seekport/);
  assert.match(re, /blexbot/);
  assert.match(re, /sogou/);
  // curl must not be global WAF (cron/health).
  assert.equal(/curl/i.test(re), false);
});
