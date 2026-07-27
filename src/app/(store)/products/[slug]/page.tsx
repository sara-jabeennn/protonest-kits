import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DifficultyBadge, StockBadge } from "@/components/store/status-badges";
import { ProductGallery } from "@/components/store/product-gallery";
import { AddToCartForm } from "@/components/store/add-to-cart-form";
import { ProductCard } from "@/components/store/product-card";
import { getProductDetailBySlug } from "@/services/catalogue.service";
import { formatPKR } from "@/lib/utils";
import { Truck, PackageCheck, Layers, Clock, Boxes, Gauge } from "lucide-react";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductDetailBySlug(slug);
  if (!data) return { title: "Kit not found" };
  return {
    title: data.product.name,
    description: data.product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProductDetailBySlug(slug);
  if (!data) notFound();

  const { product, buildableQuantity, relatedProducts } = data;
  const price = product.price.toNumber();
  const compareAt = product.compareAtPrice?.toNumber() ?? null;
  const specs = (product.specifications as Record<string, string> | null) ?? null;

  return (
    <Container className="py-10 sm:py-14">
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted">
        <Link href="/products" className="transition-colors hover:text-foreground">
          Shop
        </Link>
        <span className="text-muted-2">/</span>
        <Link
          href={`/products?category=${product.category.slug}`}
          className="transition-colors hover:text-foreground"
        >
          {product.category.name}
        </Link>
        <span className="text-muted-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery
            images={product.images}
            alt={product.name}
            categorySlug={product.category.slug}
            componentCount={product.components.length}
          />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <DifficultyBadge difficulty={product.difficulty} />
            <StockBadge buildableQuantity={buildableQuantity} />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1.5 font-mono text-xs uppercase tracking-wider text-muted-2">
            SKU {product.sku}
          </p>
          <p className="mt-4 text-muted">{product.shortDescription}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-foreground">{formatPKR(price)}</span>
            {compareAt && compareAt > price && (
              <span className="text-lg text-muted-2 line-through">{formatPKR(compareAt)}</span>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Layers, label: "Category", value: product.category.name },
              { icon: Clock, label: "Build time", value: `${product.estimatedBuildHours.toString()}h` },
              { icon: Boxes, label: "Buildable now", value: `${buildableQuantity} unit(s)` },
              {
                icon: Gauge,
                label: "Difficulty",
                value: product.difficulty[0] + product.difficulty.slice(1).toLowerCase(),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-[var(--radius-card)] border border-border bg-surface p-3"
              >
                <stat.icon className="h-4 w-4 text-accent" />
                <dt className="mt-2 text-[11px] uppercase tracking-wide text-muted-2">{stat.label}</dt>
                <dd className="mt-0.5 truncate text-sm font-semibold text-foreground">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-7">
            <AddToCartForm productId={product.id} buildableQuantity={buildableQuantity} />
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-4 text-sm text-muted">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-accent" />
              Cash on Delivery available nationwide — pay when your kit arrives.
            </div>
            <div className="flex items-center gap-2.5">
              <PackageCheck className="h-4 w-4 shrink-0 text-accent" />
              Every order is checked against live component stock before it ships.
            </div>
          </div>

          {product.technologies.length > 0 && (
            <div className="mt-7">
              <h3 className="text-sm font-semibold text-foreground">Technologies used</h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.technologies.map((tech) => (
                  <Badge key={tech} tone="accent">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-20 grid grid-cols-1 gap-10 border-t border-border pt-14 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-foreground">Description</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{product.description}</p>

          {product.learningOutcomes.length > 0 && (
            <div className="mt-9">
              <h2 className="text-xl font-bold text-foreground">What you&apos;ll learn</h2>
              <ul className="mt-4 space-y-2.5">
                {product.learningOutcomes.map((outcome) => (
                  <li key={outcome} className="flex gap-3 text-muted">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {specs && Object.keys(specs).length > 0 && (
            <div className="mt-9">
              <h2 className="text-xl font-bold text-foreground">Technical specifications</h2>
              <Card className="mt-4 divide-y divide-border overflow-hidden">
                {Object.entries(specs).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-2 gap-4 px-4 py-3 text-sm">
                    <dt className="text-muted">{key}</dt>
                    <dd className="font-medium text-foreground">{value}</dd>
                  </div>
                ))}
              </Card>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-foreground">Components included</h2>
          <Card className="mt-4 divide-y divide-border p-0">
            {product.components.map((line) => (
              <div key={line.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="text-foreground">{line.component.name}</span>
                <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-xs text-muted">
                  × {line.quantityRequired}
                </span>
              </div>
            ))}
          </Card>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-20 border-t border-border pt-14">
          <h2 className="text-xl font-bold text-foreground">Related kits</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </div>
      )}
    </Container>
  );
}
