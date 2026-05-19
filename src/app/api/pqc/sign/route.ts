import { NextResponse } from "next/server";
import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/api";
import { SIGN_ALGORITHMS } from "@/lib/pqc/algorithms";
import { signMessage } from "@/lib/pqc/signatures";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  message: z.string().min(1).max(100_000),
  keyId: z.string().optional(),
  algorithm: z.enum(SIGN_ALGORITHMS).optional(),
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
    if (!key || key.purpose !== "SIGNATURE") return jsonError("key_not_found", 404);
    algorithm = key.algorithm as (typeof SIGN_ALGORITHMS)[number];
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
    const result = signMessage({
      algorithm,
      message: parsed.data.message,
      secretKeyB64,
    });

    let recordId: string | undefined;
    if (keyId) {
      const rec = await prisma.signatureRecord.create({
        data: {
          keyId,
          messageDigest: result.messageDigest,
          signatureB64: result.signatureB64,
          verified: true,
        },
      });
      recordId = rec.id;
    }

    await writeAudit({
      action: "message_signed",
      entityType: keyId ? "PqKey" : undefined,
      entityId: keyId,
      details: { algorithm, recordId },
    });

    return NextResponse.json({ ...result, algorithm, keyId, recordId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "sign_failed";
    return jsonError(message, 500);
  }
}
