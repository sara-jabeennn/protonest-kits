"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export default function ProductDetailError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Product detail page error:", error);
  }, [error]);

  return (
    <Container className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <h2 className="text-2xl font-bold text-foreground">Couldn&apos;t load this kit</h2>
      <p className="max-w-md text-muted">Something went wrong while loading this product. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </Container>
  );
}
