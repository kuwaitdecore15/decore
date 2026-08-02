import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { contactFormSchema } from "@/lib/validations";

/**
 * POST /api/contact — public contact form endpoint.
 * Rate-limited per IP, zod-validated, honeypot-guarded (bots get a fake
 * success). The inquiry is stored silently — DB failures never surface.
 */

export async function POST(req: NextRequest) {
  const rl = rateLimit(`contact:${getClientIp(req.headers)}`);
  if (!rl.success) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Honeypot: a filled "company" field means bot — pretend success.
  if (
    typeof body === "object" &&
    body !== null &&
    "company" in body &&
    typeof (body as Record<string, unknown>).company === "string" &&
    ((body as Record<string, string>).company?.length ?? 0) > 0
  ) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 422 });
  }

  const { name, phone, email, message } = parsed.data;
  try {
    await prisma.inquiry.create({
      data: {
        type: "CONTACT",
        name,
        phone,
        email: email || null,
        message,
      },
    });
  } catch {
    // silent — DB may be unavailable; the visitor still sees success
  }

  return NextResponse.json({ ok: true });
}
