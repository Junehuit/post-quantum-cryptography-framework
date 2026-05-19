import { InventoryClient } from "@/components/InventoryClient";
import { PageHeader } from "@/components/ui/PageHeader";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const items = await prisma.inventoryItem.findMany({
    orderBy: { updatedAt: "desc" },
    include: { migrationPhase: { select: { id: true, name: true, order: true } } },
  });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Migration planning"
        title="Cryptography inventory"
        description="Document where classical asymmetric algorithms are used today and the PQ targets for each surface."
      />
      <InventoryClient initialItems={items} />
    </div>
  );
}
