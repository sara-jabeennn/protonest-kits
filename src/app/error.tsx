"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center text-foreground">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="max-w-md text-muted">
        An unexpected error occurred. Please try again, and contact us if the problem persists.
      </p>
      <button
        onClick={reset}
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground"
      >
        Try again
      </button>
    </div>
  );
}
