import { prisma } from "@/lib/prisma";

/**
 * Admin activity audit trail. Silent-fail: logging must never block an
 * admin action or crash a request when the DB is unavailable.
 */
export async function logActivity(
  adminId: string,
  action: "create" | "update" | "delete" | "login" | "status_change" | string,
  entity: string,
  entityId?: string | null,
  detail?: string | null
): Promise<void> {
  try {
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action,
        entity,
        entityId: entityId ?? null,
        detail: detail ?? null,
      },
    });
  } catch {
    // silent — audit logging is best-effort
  }
}
