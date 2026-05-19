"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

type CodePanelProps = {
  title: string;
  data: Record<string, unknown> | null;
  defaultOpen?: boolean;
};

export function CodePanel({ title, data, defaultOpen = true }: CodePanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  if (!data) return null;

  const text = JSON.stringify(data, null, 2);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-canvas">
      <div className="flex items-center justify-between border-b border-line-subtle bg-canvas-muted px-3 py-2">
        <button
          type="button"
          className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-foreground-muted transition hover:text-foreground"
          onClick={() => setOpen((v) => !v)}
        >
          <ChevronDown className={cn("h-4 w-4 transition", open && "rotate-180")} />
          {title}
        </button>
        <button
          type="button"
          className="btn-ghost !px-2 !py-1 text-xs"
          onClick={copy}
          aria-label="Copy to clipboard"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {open && (
        <pre className="max-h-48 overflow-auto p-4 font-mono text-xs leading-relaxed text-code break-all">
          {text}
        </pre>
      )}
    </div>
  );
}

type CopyTextareaProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
};

export function CopyTextarea({ label, value, onChange, rows = 3, placeholder }: CopyTextareaProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="label !mb-0">{label}</label>
        <button type="button" className="btn-ghost !px-2 !py-1 text-xs" onClick={copy} disabled={!value}>
          {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
        </button>
      </div>
      <textarea
        className="input font-mono text-xs"
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
