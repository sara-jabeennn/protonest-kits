import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/store/logo";
import { LineReveal } from "@/components/motion/line-reveal";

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
    <footer className="mt-24 border-t border-border bg-background-elevated">
      <Container className="pt-8">
        <LineReveal className="max-w-[10rem]" />
      </Container>
      <Container className="grid grid-cols-2 gap-10 py-14 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Logo />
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
                  <Link href={link.href} className="text-sm text-muted transition-colors hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-border py-6">
        <Container className="flex flex-col items-center justify-between gap-2 text-xs text-muted-2 sm:flex-row">
          <p>© {new Date().getFullYear()} ProtoNest Kits. All rights reserved.</p>
          <p>Cash on Delivery available across Pakistan.</p>
        </Container>
      </div>
    </footer>
  );
}
