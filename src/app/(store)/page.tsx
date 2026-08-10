import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/store/section-heading";
import { ProductCard } from "@/components/store/product-card";
import { FeaturedProductCard } from "@/components/store/featured-product-card";
import { FeaturedEditorial } from "@/components/store/featured-editorial";
import { HomeHero } from "@/components/store/home-hero";
import { ProductImage } from "@/components/store/product-image";
import { StoryChooseVisual, StoryBuildVisual, StoryUnderstandVisual } from "@/components/store/story-visuals";
import { CategoryMarquee } from "@/components/motion/category-marquee";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SectionCurtain } from "@/components/motion/section-curtain";
import { StoryStepper, type StoryChapter } from "@/components/motion/story-stepper";
import { MaskReveal } from "@/components/motion/mask-reveal";
import { LineReveal } from "@/components/motion/line-reveal";
import { NumberReveal } from "@/components/motion/number-reveal";
import { resolveProductImages } from "@/lib/product-images";
import {
  getFeaturedProducts,
  getBestSellingProducts,
  getCatalogueStats,
  getProductDetailBySlug,
} from "@/services/catalogue.service";
import { DIFFICULTY_LABELS } from "@/lib/utils";
import { PackageSearch, Wrench, Lightbulb, ArrowRight } from "lucide-react";

const CONTROLLER_HINTS = ["arduino", "esp32", "raspberry pi", "controller", "board", "microcontroller"];
const INPUT_HINTS = ["sensor", "motion", "pir", "button", "switch", "microphone", "joystick", "potentiometer", "touch"];
const OUTPUT_HINTS = ["camera", "buzzer", "led", "display", "screen", "motor", "speaker", "relay", "servo"];

export default async function HomePage() {
  const [featured, bestSellers, stats] = await Promise.all([
    getFeaturedProducts(6),
    getBestSellingProducts(4),
    getCatalogueStats(),
  ]);

  const heroProduct = featured[0] ?? bestSellers[0] ?? null;
  const gridFeatured = featured.filter((p) => p.id !== heroProduct?.id).slice(0, 3);
  const [large, ...small] = gridFeatured;
  const heroImages = heroProduct ? resolveProductImages(heroProduct.slug, heroProduct.images) : [];
  const heroComponentCount = heroProduct?._count.components ?? 0;
  const heroBuildHours = heroProduct ? Number(heroProduct.estimatedBuildHours) : 0;

  const heroDetail = heroProduct ? await getProductDetailBySlug(heroProduct.slug) : null;
  const heroComponents =
    heroDetail?.product.components.map((c) => ({
      id: c.id,
      name: c.component.name,
      quantityRequired: c.quantityRequired,
    })) ?? [];

  const controllerIndex = heroComponents.findIndex((c) =>
    CONTROLLER_HINTS.some((hint) => c.name.toLowerCase().includes(hint))
  );
  const controller = heroComponents[controllerIndex >= 0 ? controllerIndex : 0] ?? null;
  const otherComponents = heroComponents.filter((_, i) => i !== (controllerIndex >= 0 ? controllerIndex : 0));

  // Split the remaining BOM into the roles the "Understand" scene draws as a signal-flow diagram —
  // matched by keyword against real component names, never invented. Anything that doesn't read as
  // a sensor/input or an actuator/output (wire packs, power adapters, mounting hardware) is
  // "supporting" and left out of the flow itself rather than mis-labelled as input or output.
  const inputComponents = otherComponents.filter((c) =>
    INPUT_HINTS.some((hint) => c.name.toLowerCase().includes(hint))
  );
  const outputComponents = otherComponents.filter(
    (c) =>
      !inputComponents.includes(c) && OUTPUT_HINTS.some((hint) => c.name.toLowerCase().includes(hint))
  );
  const supportingComponents = otherComponents.filter(
    (c) => !inputComponents.includes(c) && !outputComponents.includes(c)
  );

  const chooseProducts = [heroProduct, ...featured, ...bestSellers]
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)
    .slice(0, 3)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      images: p.images,
      difficulty: p.difficulty,
      category: p.category.name,
      technologies: p.technologies,
      estimatedBuildHours: Number(p.estimatedBuildHours),
    }));

  const chapters: StoryChapter[] = [
    {
      title: "Choose",
      description: `Start with the ${heroProduct?.name ?? "right kit"} — or browse by difficulty and technology to find your own.`,
      icon: <PackageSearch className="h-5 w-5 text-accent" />,
      visual:
        heroProduct && chooseProducts.length > 0 ? (
          <StoryChooseVisual products={chooseProducts} selectedId={heroProduct.id} />
        ) : (
          <div className="h-full w-full bg-image-canvas" />
        ),
    },
    {
      title: "Build",
      description: `Assemble and wire every real part in the ${heroProduct?.name ?? "kit"}'s bill of materials, then program it from scratch.`,
      icon: <Wrench className="h-5 w-5 text-accent" />,
      visual: heroProduct ? (
        <StoryBuildVisual
          product={{ slug: heroProduct.slug, name: heroProduct.name, images: heroImages }}
          components={heroComponents}
        />
      ) : (
        <div className="h-full w-full bg-image-canvas" />
      ),
    },
    {
      title: "Understand",
      description: "See how input, controller, and output roles connect — not just how to copy the wiring.",
      icon: <Lightbulb className="h-5 w-5 text-accent" />,
      visual:
        heroProduct && controller ? (
          <StoryUnderstandVisual
            controller={controller}
            inputs={inputComponents}
            outputs={outputComponents}
            supporting={supportingComponents}
          />
        ) : (
          <div className="h-full w-full bg-image-canvas" />
        ),
    },
  ];

  return (
    <>
      {heroProduct && (
        <HomeHero
          productImage={heroImages[0] ?? null}
          productName={heroProduct.name}
          productHref={`/products/${heroProduct.slug}`}
          categoryName={heroProduct.category.name}
          difficulty={DIFFICULTY_LABELS[heroProduct.difficulty] ?? heroProduct.difficulty}
          componentCount={heroComponentCount}
          buildHours={heroBuildHours}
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
            <div className="flex flex-col gap-6">
              <RevealItem>
                <FeaturedProductCard product={large} />
              </RevealItem>
              <RevealItem className="flex-1">
                <FeaturedEditorial />
              </RevealItem>
            </div>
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

      <section className="border-y border-border bg-image-canvas py-14 sm:py-20">
        <Container>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Process</p>
            <h2 className="font-display mt-3 max-w-lg text-4xl leading-tight text-dark-text-on-light sm:text-5xl">
              Choose. Build. Understand.
            </h2>
          </Reveal>
          <div className="mt-8">
            <StoryStepper chapters={chapters} />
          </div>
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
              { icon: PackageSearch, label: "Shared components", value: stats.componentCount, suffix: "+" },
              { icon: Wrench, label: "Kits in catalogue", value: stats.productCount, suffix: "" },
              { icon: Lightbulb, label: "BOM lines tracked", value: stats.bomLineCount, suffix: "+" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
                <stat.icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                <p className="mt-4 text-2xl font-semibold text-foreground">
                  <NumberReveal value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-1 text-xs text-muted">{stat.label}</p>
              </div>
            ))}
            <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
              <PackageSearch className="h-5 w-5 text-accent" strokeWidth={1.75} />
              <p className="mt-4 text-2xl font-semibold text-foreground">Always</p>
              <p className="mt-1 text-xs text-muted">Bottleneck-aware</p>
            </div>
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

      <SectionCurtain panelClassName="bg-background-elevated">
        <section className="relative overflow-hidden bg-image-canvas py-24 sm:py-32">
          <Container className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal className="flex flex-col items-start gap-6">
              <h2 className="font-display max-w-2xl text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.02] text-dark-text-on-light">
                Stop watching projects.
                <br />
                Start building one.
              </h2>
              <LineReveal className="max-w-[8rem]" />
              <ButtonLink
                href="/products"
                size="lg"
                className="bg-dark-text-on-light text-image-canvas hover:opacity-90"
              >
                Shop all kits
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Reveal>

            {heroImages[0] && heroProduct && (
              <MaskReveal
                direction="right"
                className="relative hidden h-64 rounded-[var(--radius-card-lg)] bg-surface shadow-[var(--shadow-card)] sm:-mr-6 lg:block lg:h-80"
              >
                <ProductImage images={heroImages} slug={heroProduct.slug} alt={heroProduct.name} className="h-full w-full bg-transparent" />
              </MaskReveal>
            )}
          </Container>
        </section>
      </SectionCurtain>
    </>
  );
}
