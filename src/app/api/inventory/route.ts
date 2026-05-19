import { NextResponse } from "next/server";
import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/api";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  name: z.string().min(1).max(200),
  protocolSurface: z.string().min(1).max(500),
  classicalAlgorithm: z.string().min(1).max(200),
  pqTarget: z.string().min(1).max(200),
  status: z.enum(["planned", "pilot", "production"]).optional(),
  ownerTeam: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
  migrationPhaseId: z.string().optional(),
});

export async function GET() {
  const items = await prisma.inventoryItem.findMany({
    orderBy: { updatedAt: "desc" },
    include: { migrationPhase: { select: { id: true, name: true, order: true } } },
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const body = await parseJson<unknown>(req);
  if (!body) return jsonError("invalid_json");

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError("validation_failed", 422);

  const item = await prisma.inventoryItem.create({ data: parsed.data });
  await writeAudit({
    action: "inventory_created",
    entityType: "InventoryItem",
    entityId: item.id,
    details: { name: item.name, status: item.status },
  });

  return NextResponse.json({ item }, { status: 201 });
}
