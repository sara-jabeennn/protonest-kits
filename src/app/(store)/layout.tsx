import type { ReactNode } from "react";
import { Navbar } from "@/components/store/navbar";
import { Footer } from "@/components/store/footer";
import { IntroOverlay } from "@/components/motion/intro";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <IntroOverlay />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
