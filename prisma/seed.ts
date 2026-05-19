import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.kemOperation.deleteMany();
  await prisma.signatureRecord.deleteMany();
  await prisma.pqKey.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.migrationPhase.deleteMany();

  const phase1 = await prisma.migrationPhase.create({
    data: {
      order: 1,
      name: "Discover & inventory",
      goal: "Map asymmetric cryptography across services, SDKs, and certificate profiles.",
      gateCriteria:
        "≥90% of production TLS and signing surfaces documented with classical algorithm and PQ target.",
    },
  });

  const phase2 = await prisma.migrationPhase.create({
    data: {
      order: 2,
      name: "Hybrid pilot",
      goal: "Run ML-KEM / ML-DSA pilots in lab and staging with compatibility matrices.",
      gateCriteria:
        "Pilot coverage on non-production paths; latency and artifact-size budgets recorded; rollback tested.",
    },
  });

  await prisma.inventoryItem.createMany({
    data: [
      {
        name: "Public API gateway (TLS)",
        protocolSurface: "TLS 1.3 termination",
        classicalAlgorithm: "ECDHE-P256 + AES-128-GCM",
        pqTarget: "Hybrid X25519+ML-KEM-768",
        status: "pilot",
        ownerTeam: "Platform",
        migrationPhaseId: phase2.id,
        notes: "Evaluate nginx/openssl hybrid builds; monitor handshake size.",
      },
      {
        name: "Internal service mesh mTLS",
        protocolSurface: "SPIFFE / mesh CA",
        classicalAlgorithm: "ECDSA P-256",
        pqTarget: "ML-DSA-65",
        status: "planned",
        ownerTeam: "Security",
        migrationPhaseId: phase1.id,
      },
      {
        name: "Document signing service",
        protocolSurface: "CMS / detached signatures",
        classicalAlgorithm: "RSA-3072",
        pqTarget: "ML-DSA-87",
        status: "planned",
        ownerTeam: "IAM",
        migrationPhaseId: phase1.id,
        notes: "Larger signatures acceptable; plan HSM profile updates.",
      },
      {
        name: "Mobile SDK key exchange",
        protocolSurface: "Custom KEM in app protocol",
        classicalAlgorithm: "X25519",
        pqTarget: "ML-KEM-768",
        status: "pilot",
        ownerTeam: "Mobile",
        migrationPhaseId: phase2.id,
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      actor: "seed",
      action: "database_seeded",
      entityType: "system",
      details: JSON.stringify({ phases: 2, inventoryItems: 4 }),
    },
  });

  console.log("Seeded migration phases, inventory items, and audit log.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
