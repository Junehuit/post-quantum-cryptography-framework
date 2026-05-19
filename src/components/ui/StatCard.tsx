import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Card } from "./Card";

type StatCardProps = {
  label: string;
  value: number | string;
  href: string;
  icon: LucideIcon;
  accent?: "primary" | "quantum" | "code";
};

const accents = {
  primary: "text-primary bg-primary-soft border-primary/20",
  quantum: "text-quantum bg-quantum-soft border-quantum/20",
  code: "text-code bg-code-soft border-code/20",
};

export function StatCard({ label, value, href, icon: Icon, accent = "primary" }: StatCardProps) {
  return (
    <Link href={href} className="group block">
      <Card glow className="transition duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-foreground-muted">{label}</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-foreground">{value}</p>
          </div>
          <span
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-lg border",
              accents[accent],
            )}
          >
            <Icon className="h-5 w-5" aria-hidden />
          </span>
        </div>
      </Card>
    </Link>
  );
}
