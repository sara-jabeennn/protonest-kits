import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PackageX } from "lucide-react";

export default function StoreNotFound() {
  return (
    <Container className="flex flex-col items-center justify-center gap-4 py-32 text-center">
      <PackageX className="h-14 w-14 text-muted" />
      <h1 className="text-3xl font-bold text-foreground">Page not found</h1>
      <p className="max-w-md text-muted">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-2 flex gap-3">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/products" variant="outline">
          Shop all kits
        </ButtonLink>
      </div>
    </Container>
  );
}
