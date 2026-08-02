import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  notFound,
  parseWith,
  readJson,
  requireAdminApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { getHomepageContent } from "@/lib/data";
import { homepageSectionSchema } from "@/lib/validations";
import type { HomeSectionKey } from "@/lib/content-types";

type Ctx = { params: { section: string } };

const sectionParam = homepageSectionSchema.shape.section;

/** GET /api/admin/homepage/[section] — current content (DB or seed fallback). */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const parsed = sectionParam.safeParse(params.section);
  if (!parsed.success) return notFound("Unknown homepage section.");

  const content = await getHomepageContent(parsed.data as HomeSectionKey);
  return NextResponse.json({ ok: true, section: parsed.data, content });
}

/** PUT /api/admin/homepage/[section] — replace section content (upsert). */
export async function PUT(req: NextRequest, { params }: Ctx) {
  const { admin, error } = await requireAdminApi();
  if (error) return error;

  const sectionCheck = sectionParam.safeParse(params.section);
  if (!sectionCheck.success) return notFound("Unknown homepage section.");

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(
    z.object({ content: z.record(z.unknown()) }),
    body
  );
  if (parseError) return parseError;

  try {
    const content = data.content as Prisma.InputJsonValue;
    const row = await prisma.homepageContent.upsert({
      where: { section: sectionCheck.data },
      create: { section: sectionCheck.data, content },
      update: { content },
    });
    await logActivity(admin.sub, "update", "homepage", row.id, sectionCheck.data);
    return NextResponse.json({ ok: true, section: sectionCheck.data, content: row.content });
  } catch (err) {
    return serverError(err, "homepage.update");
  }
}
