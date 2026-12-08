import { NextRequest, NextResponse } from "next/server";

import { authorizeCron } from "@/lib/cron/auth";
import { isHeavyWorkPaused } from "@/lib/cron/pause-heavy";
import { warmAfterFeedChange } from "@/lib/cron/warm-feeds";

/**
 * Manuel keep-warm / pris-sideeffects (ikke længere planlagt i vercel.json).
 * Tidligere natlig `revalidateTag("vinbot-feeds")` skabte Fluid Function CPU
 * Duration-spikes (~27×). Friskhed = 6h Data Cache TTL + 12h warm-cron.
 * Vercel Cron bevarer ikke altid query-strings — derfor egen path.
 */
export const maxDuration = 120;

export async function GET(req: NextRequest) {
  if (isHeavyWorkPaused()) {
    return new NextResponse(null, { status: 204 });
  }

  const denied = authorizeCron(req);
  if (denied) return denied;

  const result = await warmAfterFeedChange({
    force: true,
    includeFeatured: true,
    includePriceSideEffects: true,
  });

  return NextResponse.json(result);
}
