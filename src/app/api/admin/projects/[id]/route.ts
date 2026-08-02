import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  notFound,
  parseWith,
  prismaError,
  readJson,
  requireAdminApi,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { projectSchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

const includeImages = { images: { orderBy: { sortOrder: "asc" as const } } };

/** GET /api/admin/projects/[id] — single project with images. */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: includeImages,
    });
    if (!project) return notFound("Project not found.");
    return NextResponse.json({ ok: true, project });
  } catch (err) {
    return serverError(err, "projects.get");
  }
}

/** PATCH /api/admin/projects/[id] — partial update; images replaced when sent. */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(projectSchema.partial(), body);
  if (parseError) return parseError;

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const project = await tx.project.update({
        where: { id: params.id },
        data: {
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.titleEn !== undefined ? { titleEn: data.titleEn } : {}),
          ...(data.titleAr !== undefined ? { titleAr: data.titleAr } : {}),
          ...(data.descEn !== undefined ? { descEn: data.descEn } : {}),
          ...(data.descAr !== undefined ? { descAr: data.descAr } : {}),
          ...(data.category !== undefined ? { category: data.category } : {}),
          ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
        },
      });

      if (data.images !== undefined) {
        await tx.projectImage.deleteMany({ where: { projectId: project.id } });
        if (data.images.length > 0) {
          await tx.projectImage.createMany({
            data: data.images.map((img) => ({
              projectId: project.id,
              imageUrl: img.imageUrl,
              captionEn: img.captionEn || null,
              captionAr: img.captionAr || null,
              sortOrder: img.sortOrder,
              isBefore: img.isBefore,
              isAfter: img.isAfter,
            })),
          });
        }
        const fresh = await tx.projectImage.findMany({
          where: { projectId: project.id },
        });
        const before = fresh.find((i) => i.isBefore);
        const after = fresh.find((i) => i.isAfter);
        await tx.project.update({
          where: { id: project.id },
          data: {
            beforeImageId: before?.id ?? null,
            afterImageId: after?.id ?? null,
          },
        });
      }

      return tx.project.findUniqueOrThrow({
        where: { id: project.id },
        include: includeImages,
      });
    });

    await logActivity(admin.sub, "update", "project", updated.id, updated.titleEn);
    return NextResponse.json({ ok: true, project: updated });
  } catch (err) {
    const handled = prismaError(err, "project");
    if (handled) return handled;
    return serverError(err, "projects.update");
  }
}

/** DELETE /api/admin/projects/[id] — SUPER only. */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  try {
    const project = await prisma.project.delete({ where: { id: params.id } });
    await logActivity(admin.sub, "delete", "project", project.id, project.titleEn);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2025") return notFound("Project not found.");
    return serverError(err, "projects.delete");
  }
}
