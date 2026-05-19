"use client";

import { useState } from "react";
import { ScrollText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { DataTable, DataTableBody, DataTableHead, Td, Th, Tr } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

type AuditRow = {
  id: string;
  actor: string;
  action: string;
  details: string | null;
  createdAt: string;
};

export function AuditClient({ logs }: { logs: AuditRow[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Observability"
        title="Audit log"
        description="Append-only record of framework actions. No raw shared secrets are stored."
        badge={
          <span className="pill border-primary/30 bg-primary-soft text-primary">{logs.length} events</span>
        }
      />

      <Card padding="none">
        {logs.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="No audit events"
            description="Use the crypto lab or add inventory items to generate events."
          />
        ) : (
          <div className="px-2 pb-2">
            <DataTable minWidth="720px">
              <DataTableHead>
                <Th>Time (UTC)</Th>
                <Th>Action</Th>
                <Th>Actor</Th>
                <Th>Details</Th>
              </DataTableHead>
              <DataTableBody>
                {logs.map((log) => {
                  const isLong = (log.details?.length ?? 0) > 80;
                  const isOpen = expanded === log.id;
                  return (
                    <Tr key={log.id}>
                      <Td className="font-mono text-xs text-foreground-faint whitespace-nowrap">
                        {log.createdAt.replace("T", " ").slice(0, 19)}
                      </Td>
                      <Td>
                        <span className="pill border-line bg-canvas-muted font-mono text-foreground">
                          {log.action}
                        </span>
                      </Td>
                      <Td className="text-foreground-muted">{log.actor}</Td>
                      <Td>
                        {log.details ? (
                          <button
                            type="button"
                            className="max-w-md text-left font-mono text-xs text-foreground-muted hover:text-foreground"
                            onClick={() => isLong && setExpanded(isOpen ? null : log.id)}
                          >
                            {isOpen || !isLong ? log.details : `${log.details.slice(0, 80)}…`}
                          </button>
                        ) : (
                          <span className="text-foreground-faint">—</span>
                        )}
                      </Td>
                    </Tr>
                  );
                })}
              </DataTableBody>
            </DataTable>
          </div>
        )}
      </Card>
    </div>
  );
}
