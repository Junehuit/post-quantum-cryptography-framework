import Link from "next/link";
import { ArrowRight, FlaskConical, KeyRound, Layers } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [inventoryCount, phaseCount, keyCount, recentAudit] = await Promise.all([
    prisma.inventoryItem.count(),
    prisma.migrationPhase.count(),
    prisma.pqKey.count(),
    prisma.auditLog.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-10">
      <section className="hero-glow animate-slide-up p-8 sm:p-10">
        <div className="absolute inset-0 bg-lattice bg-lattice opacity-30" aria-hidden />
        <div className="relative z-10 max-w-2xl space-y-5">
          <div className="flex flex-wrap gap-2">
            <span className="pill border-primary/30 bg-primary-soft text-primary">FIPS 203</span>
            <span className="pill border-quantum/30 bg-quantum-soft text-quantum">FIPS 204</span>
          </div>
          <h1 className="bg-gradient-to-r from-foreground via-foreground to-quantum bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Post-quantum cryptography framework
          </h1>
          <p className="text-lg leading-relaxed text-foreground-muted">
            Inventory classical asymmetric usage, sequence hybrid migration phases, and run ML-KEM /
            ML-DSA interoperability experiments in a portable lab.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/inventory" className="btn-primary">
              View inventory
            </Link>
            <Link href="/lab" className="btn-secondary">
              Open crypto lab
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Inventory items" value={inventoryCount} href="/inventory" icon={KeyRound} accent="primary" />
        <StatCard label="Migration phases" value={phaseCount} href="/phases" icon={Layers} accent="quantum" />
        <StatCard label="PQ keys (lab)" value={keyCount} href="/lab" icon={FlaskConical} accent="code" />
      </section>

      <div className="flex flex-wrap gap-2 text-sm">
        <span className="text-foreground-muted">Quick links:</span>
        {[
          { href: "/inventory", label: "Inventory" },
          { href: "/phases", label: "Phases" },
          { href: "/lab", label: "Lab" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="pill border-line bg-canvas-muted text-foreground-muted transition hover:border-primary/30 hover:text-foreground"
          >
            {l.label}
          </Link>
        ))}
      </div>

      <Card>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Recent audit events</h2>
          <Link href="/audit" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover">
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recentAudit.length === 0 ? (
          <p className="text-sm text-foreground-muted">No events yet. Run the seed script or use the crypto lab.</p>
        ) : (
          <ul className="space-y-0">
            {recentAudit.map((log, i) => (
              <li
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-3 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-canvas-muted text-xs font-mono text-foreground-faint">
                    {i + 1}
                  </span>
                  <span className="pill border-line bg-canvas-muted font-mono text-foreground">{log.action}</span>
                </div>
                <span className="font-mono text-xs text-foreground-faint">
                  {log.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
