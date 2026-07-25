import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <Container className="py-10 sm:py-14">
      <Skeleton className="mb-8 h-9 w-64" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr]">
        <Skeleton className="h-96 w-full" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 w-full" />
          ))}
        </div>
      </div>
    </Container>
  );
}
