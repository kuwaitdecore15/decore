import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { recordVisit } from "@/lib/visits";

/**
 * POST /api/visit — silent analytics ping from the public site.
 * Never fails loudly; the response is always a generic ok.
 */

export async function POST(req: NextRequest) {
  const rl = rateLimit(`visit:${getClientIp(req.headers)}`, 30);
  if (!rl.success) {
    return NextResponse.json({ ok: true });
  }

  let path = "/";
  try {
    const body = (await req.json()) as { path?: unknown };
    if (typeof body.path === "string" && body.path.startsWith("/")) {
      path = body.path;
    }
  } catch {
    // keep default path
  }

  await recordVisit(path, req.headers);
  return NextResponse.json({ ok: true });
}
