import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getCartItemCount } from "@/services/cart.service";
import { NavbarClient } from "@/components/store/navbar-client";
import { Logo } from "@/components/store/logo";
import { NavbarReveal } from "@/components/motion/navbar-reveal";

const NAV_LINKS = [
  { href: "/products", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export async function Navbar() {
  const user = await getSession();
  const cartCount = user ? await getCartItemCount(user.id) : 0;

  return (
    <NavbarReveal>
      <header className="sticky top-0 z-40 border-b border-border bg-background-elevated/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Logo />
          </Link>
          <NavbarClient links={NAV_LINKS} user={user} cartCount={cartCount} />
        </div>
      </header>
    </NavbarReveal>
  );
}
