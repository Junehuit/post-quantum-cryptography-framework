import { cn } from "@/lib/cn";

const styles: Record<string, string> = {
  planned: "border-line bg-canvas-muted text-foreground-muted",
  pilot: "border-quantum/30 bg-quantum-soft text-quantum",
  production: "border-success/30 bg-success-soft text-success",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("pill capitalize", styles[status] ?? styles.planned)}>{status}</span>
  );
}
