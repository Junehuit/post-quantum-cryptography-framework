import { cn } from "@/lib/cn";

type DataTableProps = {
  children: React.ReactNode;
  className?: string;
  minWidth?: string;
};

export function DataTable({ children, className, minWidth = "640px" }: DataTableProps) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function DataTableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="sticky top-0 z-10 bg-canvas-elevated">
      <tr className="border-b border-line text-xs uppercase tracking-wider text-foreground-muted">
        {children}
      </tr>
    </thead>
  );
}

export function DataTableBody({ children }: { children: React.ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return <th className={cn("pb-3 pr-4 font-medium", className)}>{children}</th>;
}

export function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("py-3.5 pr-4 align-top", className)}>{children}</td>;
}

export function Tr({ children }: { children: React.ReactNode }) {
  return <tr className="table-row-hover">{children}</tr>;
}
