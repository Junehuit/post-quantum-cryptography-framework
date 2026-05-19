"use client";

import { useState } from "react";
import { ChevronDown, Package } from "lucide-react";
import { cn } from "@/lib/cn";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, DataTableBody, DataTableHead, Td, Th, Tr } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/StatusBadge";

export type InventoryRow = {
  id: string;
  name: string;
  protocolSurface: string;
  classicalAlgorithm: string;
  pqTarget: string;
  status: string;
  ownerTeam: string | null;
  notes: string | null;
  migrationPhase: { id: string; name: string; order: number } | null;
};

export function InventoryClient({ initialItems }: { initialItems: InventoryRow[] }) {
  const [items, setItems] = useState(initialItems);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body = {
      name: String(fd.get("name")),
      protocolSurface: String(fd.get("protocolSurface")),
      classicalAlgorithm: String(fd.get("classicalAlgorithm")),
      pqTarget: String(fd.get("pqTarget")),
      status: String(fd.get("status")),
      ownerTeam: String(fd.get("ownerTeam") || "") || undefined,
      notes: String(fd.get("notes") || "") || undefined,
    };

    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Failed to create item");
      return;
    }
    setItems((prev) => [{ ...data.item, migrationPhase: null }, ...prev]);
    e.currentTarget.reset();
    setFormOpen(false);
  }

  return (
    <div className="space-y-6">
      <Card padding="none" className="overflow-hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between px-6 py-4 text-left transition hover:bg-canvas-muted/50"
          onClick={() => setFormOpen((v) => !v)}
        >
          <span className="font-semibold text-foreground">Add inventory item</span>
          <ChevronDown className={cn("h-5 w-5 text-foreground-muted transition", formOpen && "rotate-180")} />
        </button>
        {formOpen && (
          <form onSubmit={handleSubmit} className="space-y-4 border-t border-line px-6 pb-6 pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="System / service" name="name" required />
              <Field label="Protocol surface" name="protocolSurface" required />
              <Field label="Classical algorithm" name="classicalAlgorithm" required />
              <Field label="PQ target" name="pqTarget" required placeholder="ML-KEM-768" />
              <div>
                <label className="label" htmlFor="status">
                  Status
                </label>
                <select id="status" name="status" className="select w-full" defaultValue="planned">
                  <option value="planned">planned</option>
                  <option value="pilot">pilot</option>
                  <option value="production">production</option>
                </select>
              </div>
              <Field label="Owner team" name="ownerTeam" />
            </div>
            <div>
              <label className="label" htmlFor="notes">
                Notes
              </label>
              <textarea id="notes" name="notes" rows={2} className="input" />
            </div>
            {error && <Alert variant="error">{error}</Alert>}
            <Button type="submit" loading={loading}>
              Add item
            </Button>
          </form>
        )}
      </Card>

      <Card padding="none">
        <div className="border-b border-line px-6 py-4">
          <h2 className="font-semibold text-foreground">Cryptography inventory</h2>
          <p className="mt-1 text-sm text-foreground-muted">{items.length} systems tracked</p>
        </div>
        {items.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No inventory items"
            description="Add your first system or run npm run db:seed for sample data."
          />
        ) : (
          <div className="px-2 pb-2">
            <DataTable minWidth="720px">
              <DataTableHead>
                <Th>Name</Th>
                <Th>Surface</Th>
                <Th>Classical → PQ</Th>
                <Th>Status</Th>
                <Th>Phase</Th>
              </DataTableHead>
              <DataTableBody>
                {items.map((item) => (
                  <Tr key={item.id}>
                    <Td>
                      <span className="font-medium text-foreground">{item.name}</span>
                      {item.ownerTeam && (
                        <span className="mt-1 block text-xs text-foreground-faint">{item.ownerTeam}</span>
                      )}
                    </Td>
                    <Td className="text-foreground-muted">{item.protocolSurface}</Td>
                    <Td>
                      <span className="text-foreground-muted">{item.classicalAlgorithm}</span>
                      <span className="mx-1.5 text-foreground-faint">→</span>
                      <span className="font-mono text-xs text-quantum">{item.pqTarget}</span>
                    </Td>
                    <Td>
                      <StatusBadge status={item.status} />
                    </Td>
                    <Td className="text-foreground-muted">{item.migrationPhase?.name ?? "—"}</Td>
                  </Tr>
                ))}
              </DataTableBody>
            </DataTable>
          </div>
        )}
      </Card>
    </div>
  );
}
