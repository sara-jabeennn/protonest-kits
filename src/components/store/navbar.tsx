import { getSession } from "@/lib/auth";
import { getCartItemCount } from "@/services/cart.service";
import { NavbarClient } from "@/components/store/navbar-client";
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
      <NavbarClient links={NAV_LINKS} user={user} cartCount={cartCount} />
    </NavbarReveal>
  );
}
