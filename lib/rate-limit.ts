
import "server-only";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

export const analyticsLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, "1 m"),
  prefix: "portfolio:analytics",
  analytics: false,
});

export const githubLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, "1 m"),
  prefix: "portfolio:github",
  analytics: false,
});

export const syncLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "portfolio:sync",
  analytics: false,
});

export function getClientIP(req: Request): string {
  if (process.env.VERCEL === "1") {
    return (
      req.headers.get("x-vercel-forwarded-for")
        ?.split(",")[0]?.trim() ||
      req.headers.get("x-forwarded-for")
        ?.split(",")[0]?.trim() ||
      "unknown"
    );
  }

  return "local-development";
}

export async function checkRateLimit(
  limiter: Ratelimit,
  identifier: string
): Promise<Response | null> {
  try {
    const result = await limiter.limit(identifier);

    if (result.success) {
      return null;
    }

    const retryAfter = Math.max(
      1,
      Math.ceil((result.reset - Date.now()) / 1000)
    );

    return Response.json(
      {
        error: "Too many requests. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
          "X-RateLimit-Limit": String(result.limit),
          "X-RateLimit-Remaining": String(result.remaining),
          "X-RateLimit-Reset": String(result.reset),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return Response.json(
      { error: "Service temporarily unavailable." },
      { status: 503 }
    );
  }
}
