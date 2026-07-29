import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/store/section-heading";
import { ProductCard } from "@/components/store/product-card";
import { FeaturedProductCard } from "@/components/store/featured-product-card";
import { HomeHero } from "@/components/store/home-hero";
import { CategoryMarquee } from "@/components/motion/category-marquee";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { resolveProductImages } from "@/lib/product-images";
import { getFeaturedProducts, getBestSellingProducts } from "@/services/catalogue.service";
import { DIFFICULTY_LABELS } from "@/lib/utils";
import { PackageSearch, Wrench, Lightbulb, ArrowRight, Boxes } from "lucide-react";

const HOW_IT_WORKS = [
  {
    icon: PackageSearch,
    title: "Choose",
    description: "Browse by difficulty, technology, or category and find the right project for you.",
  },
  {
    icon: Wrench,
    title: "Build",
    description: "Follow the included guide to assemble, wire, and program your kit from scratch.",
  },
  {
    icon: Lightbulb,
    title: "Understand",
    description: "Learn what each component does and why the circuit works, not just how to copy it.",
  },
];

export default async function HomePage() {
  const [featured, bestSellers] = await Promise.all([
    getFeaturedProducts(6),
    getBestSellingProducts(4),
  ]);

  const heroProduct = featured[0] ?? bestSellers[0] ?? null;
  const gridFeatured = featured.filter((p) => p.id !== heroProduct?.id).slice(0, 3);
  const [large, ...small] = gridFeatured;
  const heroImages = heroProduct ? resolveProductImages(heroProduct.slug, heroProduct.images) : [];

  return (
    <>
      {heroProduct && (
        <HomeHero
          productImage={heroImages[0] ?? null}
          productName={heroProduct.name}
          productHref={`/products/${heroProduct.slug}`}
          categoryName={heroProduct.category.name}
          difficulty={DIFFICULTY_LABELS[heroProduct.difficulty] ?? heroProduct.difficulty}
        />
      )}

      <CategoryMarquee />

      {large && (
        <Container className="py-20 sm:py-28">
          <SectionHeading
            eyebrow="Featured"
            title="Kits worth building"
            description="A closer look at some of our most complete, best-documented builds."
            action={
              <ButtonLink href="/products" variant="outline" size="sm">
                View all kits
              </ButtonLink>
            }
          />
          <RevealGroup className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RevealItem className="lg:row-span-2">
              <FeaturedProductCard product={large} />
            </RevealItem>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {small.map((product) => (
                <RevealItem key={product.id}>
                  <ProductCard product={product} className="h-full" />
                </RevealItem>
              ))}
            </div>
          </RevealGroup>
        </Container>
      )}

      <section className="border-y border-border bg-image-canvas py-20 sm:py-28">
        <Container>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Process</p>
            <h2 className="font-display mt-3 max-w-lg text-4xl leading-tight text-dark-text-on-light sm:text-5xl">
              Choose. Build. Understand.
            </h2>
          </Reveal>
          <RevealGroup className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <RevealItem key={step.title} className="relative">
                <span className="font-display text-6xl text-dark-text-on-light/15">0{i + 1}</span>
                <div className="mt-2 flex items-center gap-2.5">
                  <step.icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                  <h3 className="text-lg font-semibold text-dark-text-on-light">{step.title}</h3>
                </div>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-dark-text-on-light/65">
                  {step.description}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <Container className="py-20 sm:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Shared component inventory
            </p>
            <h2 className="font-display mt-3 text-4xl leading-tight text-foreground sm:text-5xl">
              Every kit is assembled from real, shared parts.
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              An Arduino Uno used in one kit is drawn from the exact same physical inventory as
              every other kit that needs one. We calculate what&apos;s actually buildable from
              live component stock — never a manually-set number that can drift out of sync with
              reality.
            </p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
              possible units = floor(component stock ÷ quantity required)
              <br />
              buildable quantity = the lowest of those, across every required part.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
            {[
              { icon: Boxes, label: "Shared components", value: "22+" },
              { icon: PackageSearch, label: "Kits in catalogue", value: "12" },
              { icon: Wrench, label: "BOM lines tracked", value: "60+" },
              { icon: Lightbulb, label: "Bottleneck-aware", value: "Always" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
                <stat.icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                <p className="mt-4 text-2xl font-semibold text-foreground">{stat.value}</p>
                <p className="mt-1 text-xs text-muted">{stat.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </Container>

      {bestSellers.length > 0 && (
        <section className="border-y border-border bg-background-elevated py-20 sm:py-28">
          <Container>
            <SectionHeading eyebrow="Popular" title="Best-selling kits" />
            <RevealGroup className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => (
                <RevealItem key={product.id}>
                  <ProductCard product={product} className="h-full" />
                </RevealItem>
              ))}
            </RevealGroup>
          </Container>
        </section>
      )}

      <section className="bg-image-canvas py-24 sm:py-32">
        <Container>
          <Reveal className="flex flex-col items-start gap-6">
            <h2 className="font-display max-w-2xl text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[1.05] text-dark-text-on-light">
              Ready to build your next project?
            </h2>
            <ButtonLink
              href="/products"
              size="lg"
              className="bg-dark-text-on-light text-image-canvas hover:opacity-90"
            >
              Shop all kits
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
