import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseWith,
  readJson,
  requireSuperApi,
  serverError,
} from "@/lib/admin-api";
import { logActivity } from "@/lib/activity";
import { seedSettings } from "@/lib/seed-data";
import { SETTING_KEYS } from "@/lib/settings-keys";
import { settingsMapSchema } from "@/lib/validations";

/** GET /api/admin/settings — SUPER only. Seed defaults merged with DB values. */
export async function GET() {
  const { error } = await requireSuperApi();
  if (error) return error;

  try {
    const rows = await prisma.websiteSetting.findMany();
    const dbValues = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const settings: Record<string, string> = { ...seedSettings, ...dbValues };
    // Guarantee every managed key exists in the response.
    for (const key of SETTING_KEYS) settings[key] = settings[key] ?? "";
    return NextResponse.json({ ok: true, settings });
  } catch (err) {
    return serverError(err, "settings.get");
  }
}

/** PUT /api/admin/settings — SUPER only. Upserts whitelisted key/value pairs. */
export async function PUT(req: NextRequest) {
  const { admin, error } = await requireSuperApi();
  if (error) return error;

  const body = await readJson(req);
  if (body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const { data, error: parseError } = parseWith(settingsMapSchema, body);
  if (parseError) return parseError;

  const allowed = new Set<string>(SETTING_KEYS);
  const unknown = Object.keys(data).filter((k) => !allowed.has(k));
  if (unknown.length > 0) {
    return NextResponse.json(
      { ok: false, error: `Unknown setting keys: ${unknown.join(", ")}` },
      { status: 422 }
    );
  }

  try {
    await prisma.$transaction(
      Object.entries(data).map(([key, value]) =>
        prisma.websiteSetting.upsert({
          where: { key },
          create: { key, value },
          update: { value },
        })
      )
    );
    await logActivity(
      admin.sub,
      "update",
      "settings",
      null,
      `${Object.keys(data).length} key(s)`
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err, "settings.update");
  }
}
