"use client";

import { useState } from "react";
import { ChevronDown, GitBranchPlus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";

export type PhaseRow = {
  id: string;
  order: number;
  name: string;
  goal: string;
  gateCriteria: string;
  _count: { inventory: number };
};

export function PhasesClient({ initialPhases }: { initialPhases: PhaseRow[] }) {
  const [phases, setPhases] = useState(initialPhases);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body = {
      order: Number(fd.get("order") || phases.length + 1),
      name: String(fd.get("name")),
      goal: String(fd.get("goal")),
      gateCriteria: String(fd.get("gateCriteria")),
    };

    const res = await fetch("/api/phases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Failed to create phase");
      return;
    }
    setPhases((prev) =>
      [...prev, { ...data.phase, _count: { inventory: 0 } }].sort((a, b) => a.order - b.order),
    );
    e.currentTarget.reset();
    setFormOpen(false);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        {phases.length === 0 ? (
          <Card>
            <EmptyState
              icon={GitBranchPlus}
              title="No migration phases"
              description="Define phased rollout gates before scheduling PQ pilots."
            />
          </Card>
        ) : (
          <ol className="relative space-y-0">
            {phases.map((phase, i) => (
              <li key={phase.id} className="relative flex gap-4 pb-8 last:pb-0">
                {i < phases.length - 1 && (
                  <span
                    className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-border"
                    aria-hidden
                  />
                )}
                <span className="step-active z-10">{phase.order}</span>
                <Card className="min-w-0 flex-1" glow>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                        Phase {phase.order}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-foreground">{phase.name}</h3>
                    </div>
                    <span className="pill border-line bg-canvas-muted text-foreground-muted">
                      {phase._count.inventory} items
                    </span>
                  </div>
                  <p className="mt-4 text-sm text-foreground-muted">
                    <span className="font-medium text-foreground">Goal — </span>
                    {phase.goal}
                  </p>
                  <div className="mt-3 rounded-lg border border-line-subtle bg-canvas-muted/50 px-4 py-3 text-sm text-foreground-muted">
                    <span className="font-medium text-foreground">Gate criteria</span>
                    <p className="mt-1">{phase.gateCriteria}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </div>

      <Card padding="none" className="h-fit overflow-hidden lg:sticky lg:top-6">
        <button
          type="button"
          className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-canvas-muted/50"
          onClick={() => setFormOpen((v) => !v)}
        >
          <span className="font-semibold text-foreground">Add phase</span>
          <ChevronDown className={cn("h-5 w-5 text-foreground-muted transition", formOpen && "rotate-180")} />
        </button>
        {formOpen && (
          <form onSubmit={handleSubmit} className="space-y-4 border-t border-line px-5 pb-5 pt-4">
            <Field label="Order" name="order" type="number" defaultValue={phases.length + 1} min={0} />
            <Field label="Phase name" name="name" required />
            <div>
              <label className="label" htmlFor="goal">
                Goal
              </label>
              <textarea id="goal" name="goal" rows={2} className="input" required />
            </div>
            <div>
              <label className="label" htmlFor="gateCriteria">
                Gate criteria
              </label>
              <textarea id="gateCriteria" name="gateCriteria" rows={2} className="input" required />
            </div>
            {error && <Alert variant="error">{error}</Alert>}
            <Button type="submit" loading={loading} className="w-full">
              Add phase
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
