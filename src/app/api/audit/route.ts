import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? "50")));
  const cursor = url.searchParams.get("cursor")?.trim();

  const logs = await prisma.auditLog.findMany({
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    orderBy: { createdAt: "desc" },
  });

  const nextCursor = logs.length === limit ? logs[logs.length - 1]?.id : null;

  return NextResponse.json({ logs, nextCursor });
}
