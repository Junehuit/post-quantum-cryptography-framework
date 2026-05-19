import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const createSchema = z.object({
  order: z.number().int().min(0).optional(),
  name: z.string().min(1).max(200),
  goal: z.string().min(1).max(2000),
  gateCriteria: z.string().min(1).max(2000),
});

export async function GET() {
  const phases = await prisma.migrationPhase.findMany({
    orderBy: { order: "asc" },
    include: {
      _count: { select: { inventory: true } },
    },
  });
  return NextResponse.json({ phases });
}

export async function POST(req: Request) {
  const body = await parseJson<unknown>(req);
  if (!body) return jsonError("invalid_json");

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError("validation_failed", 422);

  const phase = await prisma.migrationPhase.create({ data: parsed.data });
  await writeAudit({
    action: "phase_created",
    entityType: "MigrationPhase",
    entityId: phase.id,
    details: { name: phase.name },
  });

  return NextResponse.json({ phase }, { status: 201 });
}
