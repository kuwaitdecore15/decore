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
import { projectSchema } from "@/lib/validations";

/** GET /api/admin/projects — all projects with images (admin listing). */
export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const projects = await prisma.project.findMany({
      include: { images: { orderBy: { sortOrder: "asc" } } },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ ok: true, projects });
  } catch (err) {
    return serverError(err, "projects.list");
  }
}

/** POST /api/admin/projects — create a project with nested images. */
export async function POST(req: NextRequest) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(projectSchema, body);
  if (parseError) return parseError;

  try {
    const project = await prisma.project.create({
      data: {
        slug: data.slug,
        titleEn: data.titleEn,
        titleAr: data.titleAr,
        descEn: data.descEn,
        descAr: data.descAr,
        category: data.category,
        isFeatured: data.isFeatured,
        images: {
          create: data.images.map((img) => ({
            imageUrl: img.imageUrl,
            captionEn: img.captionEn || null,
            captionAr: img.captionAr || null,
            sortOrder: img.sortOrder,
            isBefore: img.isBefore,
            isAfter: img.isAfter,
          })),
        },
      },
      include: { images: true },
    });

    // Wire the before/after pair pointers from the flagged images.
    const before = project.images.find((i) => i.isBefore);
    const after = project.images.find((i) => i.isAfter);
    if (before || after) {
      await prisma.project.update({
        where: { id: project.id },
        data: {
          beforeImageId: before?.id ?? null,
          afterImageId: after?.id ?? null,
        },
      });
    }

    await logActivity(admin.sub, "create", "project", project.id, data.titleEn);
    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (err) {
    const handled = prismaError(err, "project");
    if (handled) return handled;
    return serverError(err, "projects.create");
  }
}
