import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { DifficultyBadge, StockBadge } from "@/components/store/status-badges";
import { ProductGallery } from "@/components/store/product-gallery";
import { AddToCartForm } from "@/components/store/add-to-cart-form";
import { ProductCard } from "@/components/store/product-card";
import { getProductDetailBySlug } from "@/services/catalogue.service";
import { formatPKR } from "@/lib/utils";
import { Truck, PackageCheck } from "lucide-react";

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
      <nav className="mb-6 text-sm text-muted">
        <Link href="/products" className="hover:text-foreground">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-foreground">
          {product.category.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} alt={product.name} />

        <div>
          <div className="flex items-center gap-2">
            <DifficultyBadge difficulty={product.difficulty} />
            <StockBadge buildableQuantity={buildableQuantity} />
          </div>
          <h1 className="mt-3 text-3xl font-bold text-foreground">{product.name}</h1>
          <p className="mt-1 text-sm text-muted">SKU: {product.sku}</p>
          <p className="mt-4 text-muted">{product.shortDescription}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-foreground">{formatPKR(price)}</span>
            {compareAt && compareAt > price && (
              <span className="text-lg text-muted line-through">{formatPKR(compareAt)}</span>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-[var(--radius-card)] border border-border p-4 text-sm">
            <div>
              <dt className="text-muted">Category</dt>
              <dd className="font-medium text-foreground">{product.category.name}</dd>
            </div>
            <div>
              <dt className="text-muted">Estimated build time</dt>
              <dd className="font-medium text-foreground">{product.estimatedBuildHours.toString()} hours</dd>
            </div>
            <div>
              <dt className="text-muted">Buildable now</dt>
              <dd className="font-medium text-foreground">{buildableQuantity} unit(s)</dd>
            </div>
            <div>
              <dt className="text-muted">Difficulty</dt>
              <dd className="font-medium text-foreground">{product.difficulty[0]}{product.difficulty.slice(1).toLowerCase()}</dd>
            </div>
          </dl>

          <div className="mt-6">
            <AddToCartForm productId={product.id} buildableQuantity={buildableQuantity} />
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-[var(--radius-card)] bg-background p-4 text-sm text-muted">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0" />
              Cash on Delivery available nationwide — pay when your kit arrives.
            </div>
            <div className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 shrink-0" />
              Every order is checked against live component stock before it ships.
            </div>
          </div>

          {product.technologies.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-foreground">Technologies used</h3>
              <div className="mt-2 flex flex-wrap gap-2">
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

      <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-foreground">Description</h2>
          <p className="mt-3 whitespace-pre-line text-muted">{product.description}</p>

          {product.learningOutcomes.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground">What you&apos;ll learn</h2>
              <ul className="mt-3 space-y-2">
                {product.learningOutcomes.map((outcome) => (
                  <li key={outcome} className="flex gap-2 text-muted">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {specs && Object.keys(specs).length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground">Technical specifications</h2>
              <dl className="mt-3 divide-y divide-border rounded-[var(--radius-card)] border border-border">
                {Object.entries(specs).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-2 gap-4 px-4 py-3 text-sm">
                    <dt className="text-muted">{key}</dt>
                    <dd className="font-medium text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-foreground">Components included</h2>
          <ul className="mt-3 space-y-2 rounded-[var(--radius-card)] border border-border p-4">
            {product.components.map((line) => (
              <li key={line.id} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{line.component.name}</span>
                <span className="text-muted">× {line.quantityRequired}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-16">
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
