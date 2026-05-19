import { NextResponse } from "next/server";
import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/api";
import { KEM_ALGORITHMS } from "@/lib/pqc/algorithms";
import { decapsulateKem } from "@/lib/pqc/kem";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  keyId: z.string().optional(),
  algorithm: z.enum(KEM_ALGORITHMS).optional(),
  ciphertextB64: z.string().min(1),
  secretKeyB64: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  const body = await parseJson<unknown>(req);
  if (!body) return jsonError("invalid_json");

  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("validation_failed", 422);

  let algorithm = parsed.data.algorithm;
  let secretKeyB64 = parsed.data.secretKeyB64;
  const keyId = parsed.data.keyId;

  if (keyId) {
    const key = await prisma.pqKey.findUnique({ where: { id: keyId } });
    if (!key || key.purpose !== "KEM") return jsonError("key_not_found", 404);
    algorithm = key.algorithm as (typeof KEM_ALGORITHMS)[number];
    if (!secretKeyB64) {
      if (!key.privateKeyEnc) {
        return jsonError("secret_key_required_or_enable_storage", 400);
      }
      secretKeyB64 = key.privateKeyEnc;
    }
  }

  if (!algorithm || !secretKeyB64) {
    return jsonError("algorithm_and_secret_key_required");
  }

  try {
    const result = decapsulateKem({
      algorithm,
      ciphertextB64: parsed.data.ciphertextB64,
      secretKeyB64,
    });

    await writeAudit({
      action: "kem_decapsulated",
      entityType: keyId ? "PqKey" : undefined,
      entityId: keyId,
      details: { algorithm },
    });

    return NextResponse.json({ ...result, algorithm, keyId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "kem_decaps_failed";
    return jsonError(message, 500);
  }
}
