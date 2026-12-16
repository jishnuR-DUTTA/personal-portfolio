
import { revalidateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { db } from "../../../../lib/db";

import {
  syncLimiter,
  githubLimiter,
  getClientIP,
  checkRateLimit,
} from "../../../../lib/rate-limit";

export async function POST(req: Request) {
  const ipBlocked = await checkRateLimit(
    githubLimiter,
    `sync:${getClientIP(req)}`
  );

  if (ipBlocked) return ipBlocked;

  const client = db();

  const token = req.headers
    .get("authorization")
    ?.replace(/^Bearer /, "");

  if (!client || !token) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await client.auth.getUser(token);

  if (authError || !user) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const scoped = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
      },
    }
  );

  const { data: allowed, error } = await scoped
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !allowed) {
    return Response.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  const blocked = await checkRateLimit(
    syncLimiter,
    user.id
  );

  if (blocked) return blocked;

  revalidateTag("github-content", { expire: 0 });

  return Response.json({ ok: true });
}
