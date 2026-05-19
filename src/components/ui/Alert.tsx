import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/cn";

type AlertVariant = "info" | "warning" | "error";

const config: Record<
  AlertVariant,
  { icon: typeof Info; className: string }
> = {
  info: {
    icon: Info,
    className: "border-primary/30 bg-primary-soft text-foreground",
  },
  warning: {
    icon: AlertTriangle,
    className: "border-warning/30 bg-warning-soft text-foreground",
  },
  error: {
    icon: AlertCircle,
    className: "border-danger/30 bg-danger-soft text-foreground",
  },
};

export function Alert({
  variant = "info",
  children,
  className,
}: {
  variant?: AlertVariant;
  children: React.ReactNode;
  className?: string;
}) {
  const { icon: Icon, className: variantClass } = config[variant];
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed",
        variantClass,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 opacity-80" aria-hidden />
      <div className="min-w-0 flex-1 [&_code]:rounded [&_code]:bg-canvas/60 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs">
        {children}
      </div>
    </div>
  );
}
