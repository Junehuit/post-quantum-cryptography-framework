import { NextResponse } from "next/server";
import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/api";
import { KEM_ALGORITHMS } from "@/lib/pqc/algorithms";
import { encapsulateKem } from "@/lib/pqc/kem";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  keyId: z.string().optional(),
  algorithm: z.enum(KEM_ALGORITHMS).optional(),
  publicKeyB64: z.string().min(1).optional(),
  messageB64: z.string().optional(),
  peerLabel: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  const body = await parseJson<unknown>(req);
  if (!body) return jsonError("invalid_json");

  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("validation_failed", 422);

  let algorithm = parsed.data.algorithm;
  let publicKeyB64 = parsed.data.publicKeyB64;
  let keyId = parsed.data.keyId;

  if (keyId) {
    const key = await prisma.pqKey.findUnique({ where: { id: keyId } });
    if (!key || key.purpose !== "KEM") return jsonError("key_not_found", 404);
    algorithm = key.algorithm as (typeof KEM_ALGORITHMS)[number];
    publicKeyB64 = key.publicKey;
  }

  if (!algorithm || !publicKeyB64) {
    return jsonError("algorithm_and_public_key_required");
  }

  try {
    const result = encapsulateKem({
      algorithm,
      publicKeyB64,
      messageB64: parsed.data.messageB64,
    });

    let operationId: string | undefined;
    if (keyId) {
      const op = await prisma.kemOperation.create({
        data: {
          keyId,
          peerLabel: parsed.data.peerLabel,
          ciphertextB64: result.ciphertextB64,
          sharedSecretHash: result.sharedSecretHash,
        },
      });
      operationId = op.id;
    }

    await writeAudit({
      action: "kem_encapsulated",
      entityType: keyId ? "PqKey" : undefined,
      entityId: keyId,
      details: { algorithm, operationId },
    });

    return NextResponse.json({
      ...result,
      algorithm,
      keyId,
      operationId,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "kem_encaps_failed";
    return jsonError(message, 500);
  }
}
