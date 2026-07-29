"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingCart, Search, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/features/auth/actions";
import type { SessionUser } from "@/lib/auth";

type Props = {
  links: { href: string; label: string }[];
  user: SessionUser | null;
  cartCount: number;
};

export function NavbarClient({ links, user, cartCount }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  function handleSearch(formData: FormData) {
    const q = (formData.get("q") as string)?.trim();
    setOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  return (
    <>
      <nav className="hidden items-center gap-7 md:flex">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "relative text-sm font-medium text-muted transition-colors hover:text-foreground",
              pathname.startsWith(link.href) && "text-foreground"
            )}
          >
            {link.label}
            {pathname.startsWith(link.href) && (
              <span className="absolute -bottom-[21px] left-0 right-0 h-0.5 rounded-full bg-accent" />
            )}
          </Link>
        ))}
      </nav>

      <form action={handleSearch} className="hidden max-w-xs flex-1 md:flex">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
          <input
            name="q"
            type="search"
            placeholder="Search kits..."
            defaultValue={pathname === "/products" ? undefined : ""}
            className="w-full rounded-full border border-border bg-surface-2 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-2 transition-colors hover:border-border-strong focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </form>

      <div className="flex items-center gap-3">
        <Link
          href="/cart"
          aria-label="View cart"
          className="relative flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-white/8"
        >
          <ShoppingCart className="h-5 w-5" />
          {cartCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-foreground ring-2 ring-background-elevated">
              {cartCount}
            </span>
          )}
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                href="/account"
                className="flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium hover:bg-white/8"
              >
                <UserIcon className="h-4 w-4" />
                {user.name.split(" ")[0]}
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="h-10 rounded-full px-3 text-sm font-medium text-muted hover:bg-white/8"
                >
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="h-10 rounded-full px-3 text-sm font-medium hover:bg-white/8 flex items-center">
                Log in
              </Link>
              <Link
                href="/register"
                className="flex h-10 items-center rounded-full bg-accent px-4 text-sm font-medium text-accent-foreground hover:bg-accent-hover"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/8 md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 top-16 z-30 border-b border-border bg-background-elevated p-4 shadow-[var(--shadow-card)] md:hidden">
          <form action={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
              <input
                name="q"
                type="search"
                placeholder="Search kits..."
                className="w-full rounded-full border border-border bg-surface-2 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-2 focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </form>
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/8"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 border-t border-border" />
            {user ? (
              <>
                <Link href="/account" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/8">
                  My account
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-muted hover:bg-white/8">
                    Log out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/8">
                  Log in
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/8">
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
