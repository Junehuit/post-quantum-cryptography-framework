import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-canvas-muted text-foreground-muted">
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <p className="font-medium text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-foreground-muted">{description}</p>}
    </div>
  );
}
