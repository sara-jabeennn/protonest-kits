import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { requireUser } from "@/lib/auth";

const LINKS = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Order history" },
];

export default async function AccountLayout({ children }: { children: ReactNode }) {
  await requireUser();

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="text-3xl font-bold text-foreground">My Account</h1>
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-[var(--radius-card)] px-4 py-2.5 text-sm font-medium text-muted hover:bg-black/5 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div>{children}</div>
      </div>
    </Container>
  );
}
