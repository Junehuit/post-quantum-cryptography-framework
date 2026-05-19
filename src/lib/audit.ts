import { prisma } from "@/lib/prisma";

export async function writeAudit(params: {
  action: string;
  actor?: string;
  entityType?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      actor: params.actor ?? "api",
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      details: params.details ? JSON.stringify(params.details) : null,
    },
  });
}
