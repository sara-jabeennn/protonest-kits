import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/container";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All kits" },
      { href: "/products?difficulty=BEGINNER", label: "Beginner kits" },
      { href: "/products?difficulty=INTERMEDIATE", label: "Intermediate kits" },
      { href: "/products?difficulty=ADVANCED", label: "Advanced kits" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/shipping-returns", label: "Shipping & returns" },
      { href: "/terms", label: "Terms & conditions" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <Container className="grid grid-cols-2 gap-10 py-14 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Image src="/logo/logo.svg" alt="ProtoNest Kits" width={168} height={36} />
          <p className="mt-4 max-w-xs text-sm text-muted">
            Build Beyond the Tutorial. STEM, electronics, robotics, and IoT project kits for
            students, beginners, and makers.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
            <ul className="mt-4 space-y-3">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-border py-6">
        <Container className="flex flex-col items-center justify-between gap-2 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} ProtoNest Kits. All rights reserved.</p>
          <p>Cash on Delivery available across Pakistan.</p>
        </Container>
      </div>
    </footer>
  );
}
