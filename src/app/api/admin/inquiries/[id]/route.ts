import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  notFound,
  parseWith,
  readJson,
  requireAdminApi,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { inquiryStatusSchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

/** GET /api/admin/inquiries/[id] — full inquiry detail. */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: params.id },
      include: { service: { select: { id: true, titleEn: true } } },
    });
    if (!inquiry) return notFound("Inquiry not found.");
    return NextResponse.json({ ok: true, inquiry });
  } catch (err) {
    return serverError(err, "inquiries.get");
  }
}

/** PATCH /api/admin/inquiries/[id] — update status (NEW/CONTACTED/CLOSED). */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(inquiryStatusSchema, body);
  if (parseError) return parseError;

  try {
    const inquiry = await prisma.inquiry.update({
      where: { id: params.id },
      data: { status: data.status },
    });
    await logActivity(
      admin.sub,
      "status_change",
      "inquiry",
      inquiry.id,
      `${inquiry.name} → ${data.status}`
    );
    return NextResponse.json({ ok: true, inquiry });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Inquiry not found.");
    return serverError(err, "inquiries.update");
  }
}

/** DELETE /api/admin/inquiries/[id] — SUPER only. */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  try {
    const inquiry = await prisma.inquiry.delete({ where: { id: params.id } });
    await logActivity(admin.sub, "delete", "inquiry", inquiry.id, inquiry.name);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Inquiry not found.");
    return serverError(err, "inquiries.delete");
  }
}
