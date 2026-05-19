"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  FlaskConical,
  Home,
  KeyRound,
  Layers,
  Menu,
  ScrollText,
  Shield,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

const nav = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/inventory", label: "Inventory", icon: KeyRound },
  { href: "/phases", label: "Phases", icon: Layers },
  { href: "/lab", label: "Crypto lab", icon: FlaskConical },
  { href: "/audit", label: "Audit log", icon: ScrollText },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {nav.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={active ? "sidebar-link-active" : "sidebar-link"}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="page-shell flex min-h-screen">
      <div className="ambient-bg" aria-hidden />
      <div className="ambient-lattice" aria-hidden />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-canvas/95 backdrop-blur-xl lg:flex">
        <div className="flex items-center gap-3 border-b border-line px-5 py-5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-quantum text-sm font-bold text-white shadow-glow-sm">
            PQ
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-foreground">PQ Framework</p>
            <p className="truncate text-xs text-foreground-muted">ML-KEM · ML-DSA</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <NavLinks />
        </div>
        <div className="border-t border-line px-4 py-4">
          <p className="text-xs leading-relaxed text-foreground-faint">
            Lab-grade primitives via @noble/post-quantum. Not for production PKI without HSM review.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-quantum text-xs font-bold text-white">
            PQ
          </span>
          <span className="text-sm font-semibold text-foreground">PQ Framework</span>
        </Link>
        <button
          type="button"
          className="btn-ghost !p-2"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu overlay"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-line bg-canvas-elevated shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-4">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">Navigation</span>
              </div>
              <button type="button" className="btn-ghost !p-2" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-60">
        <main
          id="main"
          className={cn(
            "mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-20 lg:px-8 lg:pt-10",
            "animate-fade-in",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
