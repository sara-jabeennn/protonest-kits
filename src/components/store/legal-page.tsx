import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted">Last updated: July 2026</p>
        <div className="prose-legal mt-8 flex flex-col gap-6 text-muted [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_p]:leading-relaxed [&_li]:leading-relaxed">
          {children}
        </div>
      </div>
    </Container>
  );
}
