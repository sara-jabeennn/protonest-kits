import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <Container className="py-10 sm:py-14">
      <Skeleton className="mb-8 h-12 w-72" />
      <Skeleton className="mb-6 h-10 w-full max-w-xl" />
      <Skeleton className="mb-8 h-14 w-full" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-80 w-full" />
        ))}
      </div>
    </Container>
  );
}
