
import { serverDb } from "../../../lib/db-server";

import {
  analyticsLimiter,
  getClientIP,
  checkRateLimit,
} from "../../../lib/rate-limit";

export async function POST(req: Request) {
  const blocked = await checkRateLimit(
    analyticsLimiter,
    getClientIP(req)
  );

  if (blocked) return blocked;

  try {
    const { kind, target } = await req.json();

    if (
      !["visit", "resume", "project"].includes(kind) ||
      typeof target !== "string" ||
      target.length > 100
    ) {
      return new Response(null, { status: 400 });
    }

    const client = serverDb();

    if (!client) {
      return new Response(null, { status: 204 });
    }

    const { error } = await client
      .from("events")
      .insert({ kind, target });

    return new Response(null, {
      status: error ? 503 : 204,
    });
  } catch {
    return new Response(null, { status: 400 });
  }
}
