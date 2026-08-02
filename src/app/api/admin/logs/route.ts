import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperApi, serverError } from "@/lib/admin-api";

const PAGE_SIZE = 20;

/** GET /api/admin/logs — SUPER only. Paginated activity log, newest first. */
export async function GET(req: NextRequest) {
  const { error } = await requireSuperApi();
  if (error) return error;

  const pageParam = Number.parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  try {
    const [total, logs] = await Promise.all([
      prisma.adminActivityLog.count(),
      prisma.adminActivityLog.findMany({
        include: { admin: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
    ]);
    return NextResponse.json({
      ok: true,
      logs,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    });
  } catch (err) {
    return serverError(err, "logs.list");
  }
}
