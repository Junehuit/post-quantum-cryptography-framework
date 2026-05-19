import { cn } from "@/lib/cn";

type CardProps = {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  padding?: "none" | "sm" | "md";
};

export function Card({ children, className, glow, padding = "md" }: CardProps) {
  const paddingClass =
    padding === "none" ? "p-0" : padding === "sm" ? "p-4" : "p-6";

  return (
    <div className={cn(glow ? "card-glow" : "card", paddingClass, className)}>{children}</div>
  );
}
