
import {
  github,
  username,
  readme,
} from "../../../lib/github";

import {
  githubLimiter,
  getClientIP,
  checkRateLimit,
} from "../../../lib/rate-limit";

export async function GET(req: Request) {
  const blocked = await checkRateLimit(
    githubLimiter,
    getClientIP(req)
  );

  if (blocked) return blocked;

  try {
    const r = await github(
      `/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`
    );

    if (!r.ok) throw Error();

    const repos = await r.json();

    const profile = await readme(username).catch(
      () => null
    );

    return Response.json({
      repos,
      profile,
      username,
    });
  } catch {
    return Response.json({
      repos: [],
      message: "GitHub temporarily unavailable.",
      username,
    });
  }
}
