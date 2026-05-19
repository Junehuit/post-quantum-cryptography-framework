-- Reference DDL for post-quantum-cryptography-framework (SQLite).
-- Source of truth: prisma/schema.prisma — keep in sync when models change.

CREATE TABLE "InventoryItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "protocolSurface" TEXT NOT NULL,
    "classicalAlgorithm" TEXT NOT NULL,
    "pqTarget" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'planned',
    "ownerTeam" TEXT,
    "notes" TEXT,
    "migrationPhaseId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InventoryItem_migrationPhaseId_fkey" FOREIGN KEY ("migrationPhaseId") REFERENCES "MigrationPhase" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "InventoryItem_status_idx" ON "InventoryItem"("status");
CREATE INDEX "InventoryItem_migrationPhaseId_idx" ON "InventoryItem"("migrationPhaseId");

CREATE TABLE "MigrationPhase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "order" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "gateCriteria" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE TABLE "PqKey" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "label" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "algorithm" TEXT NOT NULL,
    "publicKey" TEXT NOT NULL,
    "privateKeyEnc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rotatedAt" DATETIME
);

CREATE INDEX "PqKey_purpose_idx" ON "PqKey"("purpose");
CREATE INDEX "PqKey_algorithm_idx" ON "PqKey"("algorithm");

CREATE TABLE "KemOperation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "keyId" TEXT NOT NULL,
    "peerLabel" TEXT,
    "ciphertextB64" TEXT NOT NULL,
    "sharedSecretHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KemOperation_keyId_fkey" FOREIGN KEY ("keyId") REFERENCES "PqKey" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "KemOperation_keyId_idx" ON "KemOperation"("keyId");
CREATE INDEX "KemOperation_createdAt_idx" ON "KemOperation"("createdAt");

CREATE TABLE "SignatureRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "keyId" TEXT NOT NULL,
    "messageDigest" TEXT NOT NULL,
    "signatureB64" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SignatureRecord_keyId_fkey" FOREIGN KEY ("keyId") REFERENCES "PqKey" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "SignatureRecord_keyId_idx" ON "SignatureRecord"("keyId");
CREATE INDEX "SignatureRecord_createdAt_idx" ON "SignatureRecord"("createdAt");

CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "actor" TEXT NOT NULL DEFAULT 'api',
    "action" TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "details" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");
CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");
