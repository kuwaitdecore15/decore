import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";

/**
 * Privacy-conscious visit tracking: the raw IP and user agent are never
 * stored — only a salted SHA-256 hash. All failures are silent; analytics
 * must never break the public site.
 */

function visitorHash(headers: Headers): string {
  const ip = getClientIp(headers);
  const ua = headers.get("user-agent") ?? "unknown";
  const salt = process.env.JWT_SECRET ?? "decore";
  return createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("hex");
}

export async function recordVisit(
  path: string,
  headers: Headers
): Promise<void> {
  try {
    await prisma.pageVisit.create({
      data: { path: path.slice(0, 500), visitorHash: visitorHash(headers) },
    });
  } catch {
    // silent — DB may not be configured yet
  }
}

export async function getVisitorCount(): Promise<number> {
  try {
    return await prisma.pageVisit.count();
  } catch {
    return 0;
  }
}
