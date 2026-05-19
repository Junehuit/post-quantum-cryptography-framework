import { NextResponse } from "next/server";
import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/api";
import { KEM_ALGORITHMS } from "@/lib/pqc/algorithms";
import { generateKemKeypair } from "@/lib/pqc/kem";
import { maybePrivateKey } from "@/lib/pqc/storage";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  algorithm: z.enum(KEM_ALGORITHMS).default("ML-KEM-768"),
  label: z.string().min(1).max(200).default("lab-kem-key"),
});

export async function POST(req: Request) {
  const body = await parseJson<unknown>(req);
  if (!body) return jsonError("invalid_json");

  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("validation_failed", 422);

  try {
    const keys = generateKemKeypair(parsed.data.algorithm);
    const stored = maybePrivateKey(keys.secretKeyB64);

    const record = await prisma.pqKey.create({
      data: {
        label: parsed.data.label,
        purpose: "KEM",
        algorithm: keys.algorithm,
        publicKey: keys.publicKeyB64,
        privateKeyEnc: stored,
      },
    });

    await writeAudit({
      action: "kem_key_generated",
      entityType: "PqKey",
      entityId: record.id,
      details: { algorithm: keys.algorithm, privateKeyStored: Boolean(stored) },
    });

    return NextResponse.json(
      {
        keyId: record.id,
        algorithm: keys.algorithm,
        publicKeyB64: keys.publicKeyB64,
        secretKeyB64: stored ? keys.secretKeyB64 : undefined,
        privateKeyStored: Boolean(stored),
        publicKeyLength: keys.publicKeyLength,
        secretKeyLength: keys.secretKeyLength,
      },
      { status: 201 },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "kem_generate_failed";
    return jsonError(message, 500);
  }
}
