import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center text-foreground">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="max-w-md text-muted">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/" className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground">
        Back to home
      </Link>
    </div>
  );
}
