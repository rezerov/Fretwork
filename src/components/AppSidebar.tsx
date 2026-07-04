"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Guitar,
  Grid3x3,
  Ear,
  Timer,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth";

const NAV = [
  { href: "/chords", label: "Chords", icon: Guitar },
  { href: "/scales", label: "Scales", icon: Grid3x3 },
  { href: "/ear-training", label: "Ear Training", icon: Ear },
  { href: "/routines", label: "Routine", icon: Timer },
  { href: "/rhythm", label: "Rhythm", icon: Activity },
];

function Brand() {
  return (
    <Link href="/chords" className="flex items-center gap-2 px-2 py-1">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Guitar className="size-5" />
      </span>
      <span className="text-lg font-bold tracking-tight">Fretwork</span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
            )}
          >
            <Icon className="size-[18px] shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Footer({ onNavigate }: { onNavigate?: () => void }) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const settingsActive = pathname.startsWith("/settings");
  return (
    <div className="mt-auto flex flex-col gap-2 border-t border-sidebar-border pt-3">
      <Link
        href="/settings"
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          settingsActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
        )}
      >
        <Settings className="size-[18px] shrink-0" />
        Settings
      </Link>
      <div className="flex items-center justify-between px-1">
        <span className="truncate text-xs text-muted-foreground" title={user?.email ?? ""}>
          {user?.email}
        </span>
        <ThemeToggle />
      </div>
      <Button variant="ghost" size="sm" className="justify-start" onClick={() => signOut()}>
        <LogOut className="size-4" />
        Sign out
      </Button>
    </div>
  );
}

export function AppSidebar({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen md:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4 md:flex">
        <Brand />
        <NavLinks />
        <Footer />
      </aside>

      {/* mobile top bar */}
      <div className="flex items-center justify-between border-b border-sidebar-border bg-sidebar px-3 py-2 md:hidden">
        <Brand />
        <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Menu">
          <Menu className="size-5" />
        </Button>
      </div>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4">
            <div className="flex items-center justify-between">
              <Brand />
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close">
                <X className="size-5" />
              </Button>
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
            <Footer onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-10">{children}</div>
      </main>
    </div>
  );
}
