import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { AccountNav } from "@/components/store/account-nav";
import { requireUser } from "@/lib/auth";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  await requireUser();

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 border-b border-border pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">My Account</h1>
      </div>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
        <AccountNav />
        <div>{children}</div>
      </div>
    </Container>
  );
}
