import { NextResponse } from "next/server";
import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/api";
import { SIGN_ALGORITHMS } from "@/lib/pqc/algorithms";
import { verifyMessage } from "@/lib/pqc/signatures";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  message: z.string().min(1).max(100_000),
  signatureB64: z.string().min(1),
  keyId: z.string().optional(),
  algorithm: z.enum(SIGN_ALGORITHMS).optional(),
  publicKeyB64: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  const body = await parseJson<unknown>(req);
  if (!body) return jsonError("invalid_json");

  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("validation_failed", 422);

  let algorithm = parsed.data.algorithm;
  let publicKeyB64 = parsed.data.publicKeyB64;
  const keyId = parsed.data.keyId;

  if (keyId) {
    const key = await prisma.pqKey.findUnique({ where: { id: keyId } });
    if (!key || key.purpose !== "SIGNATURE") return jsonError("key_not_found", 404);
    algorithm = key.algorithm as (typeof SIGN_ALGORITHMS)[number];
    publicKeyB64 = key.publicKey;
  }

  if (!algorithm || !publicKeyB64) {
    return jsonError("algorithm_and_public_key_required");
  }

  try {
    const result = verifyMessage({
      algorithm,
      message: parsed.data.message,
      signatureB64: parsed.data.signatureB64,
      publicKeyB64,
    });

    await writeAudit({
      action: "signature_verified",
      entityType: keyId ? "PqKey" : undefined,
      entityId: keyId,
      details: { algorithm, verified: result.verified },
    });

    return NextResponse.json({ ...result, algorithm, keyId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "verify_failed";
    return jsonError(message, 500);
  }
}
