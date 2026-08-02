import { NextResponse, type NextRequest } from "next/server";
import { getSettings } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { uploadImage } from "@/lib/storage";
import { quoteFormSchema } from "@/lib/validations";
import { buildWhatsAppLink } from "@/lib/whatsapp";

/**
 * POST /api/quote — quote request endpoint (multipart FormData).
 * Rate-limited, zod-validated, honeypot-guarded. Stores a QUOTE inquiry
 * (service + area folded into the message), uploads the optional photo to
 * storage, and returns a WhatsApp deep link with every detail pre-filled
 * so the visitor can deliver the request instantly. All external failures
 * (DB, storage) are silent — the WhatsApp handoff is the contract.
 */

export async function POST(req: NextRequest) {
  const rl = rateLimit(`quote:${getClientIp(req.headers)}`);
  if (!rl.success) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Honeypot — pretend success for bots.
  const company = form.get("company");
  if (typeof company === "string" && company.length > 0) {
    const settings = await getSettings().catch(() => ({} as Record<string, string>));
    return NextResponse.json({
      ok: true,
      whatsappUrl: buildWhatsAppLink(settings.whatsapp ?? "96599008877", ["Hello"]),
    });
  }

  const parsed = quoteFormSchema.safeParse({
    name: form.get("name"),
    phone: form.get("phone"),
    email: form.get("email") ?? "",
    serviceId: form.get("serviceId") ?? "",
    areaSize: form.get("areaSize") ?? "",
    message: form.get("message"),
    company: "",
  });
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 422 });
  }

  const { name, phone, email, serviceId, areaSize, message } = parsed.data;

  // Resolve the service (slug) to a DB row when possible.
  let serviceDbId: string | null = null;
  let serviceTitle = serviceId || "";
  if (serviceId) {
    try {
      const svc = await prisma.service.findUnique({
        where: { slug: serviceId },
        select: { id: true, titleEn: true },
      });
      if (svc) {
        serviceDbId = svc.id;
        serviceTitle = svc.titleEn;
      }
    } catch {
      // silent — fall through with the slug as the label
    }
  }

  // Optional photo attachment (≤ 5 MB jpg/png/webp — enforced by uploadImage).
  let attachmentUrl: string | null = null;
  const attachment = form.get("attachment");
  if (attachment instanceof File && attachment.size > 0) {
    try {
      attachmentUrl = await uploadImage(attachment, "inquiries");
    } catch {
      attachmentUrl = null; // silent — never block the inquiry on storage
    }
  }

  // Store the inquiry with service/area folded into the message body.
  const composedMessage = [
    serviceTitle ? `Service: ${serviceTitle}` : null,
    areaSize ? `Area: ${areaSize} m²` : null,
    "",
    message,
  ]
    .filter((l) => l !== null)
    .join("\n")
    .trim();

  try {
    await prisma.inquiry.create({
      data: {
        type: "QUOTE",
        name,
        phone,
        email: email || null,
        serviceId: serviceDbId,
        areaSize: areaSize || null,
        message: composedMessage,
        attachmentUrl,
      },
    });
  } catch {
    // silent — DB may be unavailable
  }

  const settings = await getSettings().catch(
    () => ({ whatsapp: "96599008877" }) as Record<string, string>
  );

  const whatsappUrl = buildWhatsAppLink(settings.whatsapp ?? "96599008877", [
    "New Quote Request — Decore Kuwait",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    email ? `Email: ${email}` : "",
    serviceTitle ? `Service: ${serviceTitle}` : "",
    areaSize ? `Area: ${areaSize} m²` : "",
    attachmentUrl ? `Photo: ${attachmentUrl}` : "",
    "",
    "Details:",
    message,
  ]);

  return NextResponse.json({ ok: true, whatsappUrl });
}
