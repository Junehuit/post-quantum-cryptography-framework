"use client";

import { cn } from "@/lib/cn";

type Tab = { id: string; label: string };

type SectionTabsProps = {
  tabs: Tab[];
  active: string;
  onChange: (id: string) => void;
};

export function SectionTabs({ tabs, active, onChange }: SectionTabsProps) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-canvas-muted p-1" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={cn(
            "rounded-md px-4 py-2 text-sm font-medium transition",
            active === tab.id
              ? "bg-canvas-elevated text-foreground shadow-sm"
              : "text-foreground-muted hover:text-foreground",
          )}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function StepFlow({
  steps,
  current,
}: {
  steps: { label: string }[];
  current: number;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-2 sm:gap-4">
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step.label} className="flex items-center gap-2">
            <span className={done ? "step-done" : active ? "step-active" : "step-pending"}>
              {done ? "✓" : i + 1}
            </span>
            <span
              className={cn(
                "text-xs font-medium sm:text-sm",
                active ? "text-foreground" : "text-foreground-muted",
              )}
            >
              {step.label}
            </span>
            {i < steps.length - 1 && (
              <span className="hidden h-px w-6 bg-border sm:block" aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}
