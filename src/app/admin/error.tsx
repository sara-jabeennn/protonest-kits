"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Admin panel error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <h2 className="text-2xl font-bold text-foreground">Something went wrong</h2>
      <p className="max-w-md text-muted">This admin page couldn&apos;t load. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
