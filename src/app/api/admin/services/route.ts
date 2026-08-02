import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseWith,
  prismaError,
  readJson,
  requireAdminApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { serviceSchema } from "@/lib/validations";

/** GET /api/admin/services — full list (including inactive), ordered. */
export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const services = await prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ ok: true, services });
  } catch (err) {
    return serverError(err, "services.list");
  }
}

/** POST /api/admin/services — create a service. */
export async function POST(req: NextRequest) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(serviceSchema, body);
  if (parseError) return parseError;

  try {
    const service = await prisma.service.create({
      data: {
        slug: data.slug,
        titleEn: data.titleEn,
        titleAr: data.titleAr,
        descEn: data.descEn,
        descAr: data.descAr,
        imageUrl: data.imageUrl || null,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
    await logActivity(admin.sub, "create", "service", service.id, data.titleEn);
    return NextResponse.json({ ok: true, service }, { status: 201 });
  } catch (err) {
    const handled = prismaError(err, "service");
    if (handled) return handled;
    return serverError(err, "services.create");
  }
}
