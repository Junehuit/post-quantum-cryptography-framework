import { AuditClient } from "@/components/AuditClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = { title: "Audit log" };

export default async function AuditPage() {
  const logs = await prisma.auditLog.findMany({
    take: 100,
    orderBy: { createdAt: "desc" },
  });

  const serialized = logs.map((log) => ({
    id: log.id,
    actor: log.actor,
    action: log.action,
    details: log.details,
    createdAt: log.createdAt.toISOString(),
  }));

  return <AuditClient logs={serialized} />;
}
