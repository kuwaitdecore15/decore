import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, serverError } from "@/lib/admin-api";

/**
 * GET /api/admin/inquiries — list all contact/quote submissions.
 * Filters: ?type=CONTACT|QUOTE  ?status=NEW|CONTACTED|CLOSED
 */
export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const type = req.nextUrl.searchParams.get("type");
  const status = req.nextUrl.searchParams.get("status");

  try {
    const inquiries = await prisma.inquiry.findMany({
      where: {
        ...(type === "CONTACT" || type === "QUOTE" ? { type } : {}),
        ...(status === "NEW" || status === "CONTACTED" || status === "CLOSED"
          ? { status }
          : {}),
      },
      include: { service: { select: { id: true, titleEn: true } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    return NextResponse.json({ ok: true, inquiries });
  } catch (err) {
    return serverError(err, "inquiries.list");
  }
}
