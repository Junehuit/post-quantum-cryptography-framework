import { PhasesClient } from "@/components/PhasesClient";
import { PageHeader } from "@/components/ui/PageHeader";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = { title: "Migration phases" };

export default async function PhasesPage() {
  const phases = await prisma.migrationPhase.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { inventory: true } } },
  });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Phased rollout"
        title="Migration phases"
        description="Sequence PQ adoption into measurable phases with explicit gate criteria—not a single flag day."
      />
      <PhasesClient initialPhases={phases} />
    </div>
  );
}
