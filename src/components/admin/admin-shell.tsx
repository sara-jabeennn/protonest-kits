"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Package,
  Layers,
  Cpu,
  Boxes,
  ShoppingBag,
  Users,
  Mail,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/features/auth/actions";
import { Logo } from "@/components/store/logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Layers },
  { href: "/admin/components", label: "Components", icon: Cpu },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: Mail },
];

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-[var(--radius-card)] px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-accent-soft text-foreground"
                : "text-muted hover:bg-white/8 hover:text-foreground"
            )}
          >
            {active && (
              <span className="absolute -left-5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
            )}
            <item.icon className={cn("h-4.5 w-4.5", active ? "text-accent" : "text-muted-2 group-hover:text-foreground")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({
  name,
  email,
  children,
}: {
  name: string;
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-background-elevated px-5 pl-8 pt-6 lg:flex">
        <Link href="/admin" className="mb-1 flex items-center gap-2">
          <Logo />
        </Link>
        <p className="mb-7 pl-[42px] text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-2">
          Admin
        </p>
        <NavLinks pathname={pathname} />
        <div className="mt-auto flex flex-col gap-1 border-t border-border pb-6 pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-[var(--radius-card)] px-3 py-2 text-sm text-muted transition-colors hover:bg-white/8 hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" />
            View storefront
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 rounded-[var(--radius-card)] px-3 py-2 text-sm text-muted transition-colors hover:bg-white/8 hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background-elevated/85 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-white/8 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <div className="text-right text-sm">
              <p className="font-medium text-foreground">{name}</p>
              <p className="text-xs text-muted-2">{email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent ring-1 ring-inset ring-accent/25">
              {name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-border bg-background-elevated p-5">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-white/8"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            <form action={logoutAction} className="mt-auto border-t border-border pt-4">
              <button
                type="submit"
                className="flex w-full items-center gap-2 rounded-[var(--radius-card)] px-3 py-2 text-sm text-muted hover:bg-white/8"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
