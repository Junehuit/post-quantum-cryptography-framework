# Post-Quantum Cryptography Framework

## Overview

A framework for planning and implementing cryptographic agility toward post-quantum (PQ) algorithms: inventorying asymmetric primitives in use today, sequencing hybrid transitions, and testing interoperability with **ML-KEM** and **ML-DSA** in a portable lab.

## Goals

- **Make migration tractable.** Decompose PQ adoption into inventory, experimentation, phased rollout, and monitoring—not a single catastrophic flag day.
- **Promote interoperability.** Run standardized KEM and signature operations with copy-friendly base64 artifacts for client/server experiments.
- **Preserve compliance posture.** Tie inventory rows to migration phases with explicit gate criteria.

## Run locally

```bash
cd post-quantum-cryptography-framework
cp .env.example .env
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. SQLite lives at `prisma/dev.db` (gitignored). Reference DDL is in [`schema/schema.sql`](schema/schema.sql).

### Stack

- **Next.js 14** (App Router) + TypeScript + Tailwind
- **Prisma** + **SQLite** for inventory, phases, keys, operations, and audit log
- **@noble/post-quantum** — pure JS ML-KEM (FIPS 203) and ML-DSA (FIPS 204)
- **Vitest** for crypto round-trip tests

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm test` | Run ML-KEM / ML-DSA round-trip tests |
| `npm run db:push` | Apply Prisma schema to SQLite |
| `npm run db:seed` | Seed phases and sample inventory |
| `npm run db:reset` | Reset DB and re-seed |

## API surface

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/api/inventory` | List / create inventory items |
| GET/POST | `/api/phases` | List / create migration phases |
| POST | `/api/pqc/kem/generate` | Generate ML-KEM keypair |
| POST | `/api/pqc/kem/encaps` | Encapsulate shared secret |
| POST | `/api/pqc/kem/decaps` | Decapsulate shared secret |
| POST | `/api/pqc/sign/generate` | Generate ML-DSA keypair |
| POST | `/api/pqc/sign` | Sign a message |
| POST | `/api/pqc/verify` | Verify a signature |
| GET | `/api/audit` | Paginated audit log |

Supported algorithms: `ML-KEM-512`, `ML-KEM-768`, `ML-KEM-1024`, `ML-DSA-44`, `ML-DSA-65`, `ML-DSA-87`.

## Lab vs production

This repository is a **framework and lab surface**, not a complete HSM-backed PKI or TLS terminator.

- **Default:** private keys are **not** persisted; only public keys and operation metadata are stored.
- Set `PQC_STORE_PRIVATE_KEYS=1` in `.env` only for local experiments—never in production without proper key management.
- Raw shared secrets are **never** written to the database; at most a SHA-256 hash is stored for demo correlation.
- Production PQ rollout typically requires hybrid TLS (classical + PQ), certificate profile updates, HSM/KMS support, and client compatibility matrices—documented in inventory rows, implemented outside this lab.

## Database schema

Prisma models: `InventoryItem`, `MigrationPhase`, `PqKey`, `KemOperation`, `SignatureRecord`, `AuditLog`.

See [`prisma/schema.prisma`](prisma/schema.prisma) and [`schema/schema.sql`](schema/schema.sql).

## Deploy notes

- Set `DATABASE_URL` if you move off the default SQLite file URL.
- For Postgres, change `provider` in `schema.prisma` and re-run `db push` or migrations.
