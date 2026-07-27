import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/store/section-heading";
import { ProductCard } from "@/components/store/product-card";
import { HeroBackground } from "@/components/store/hero-background";
import { getCategoryTheme } from "@/components/store/category-theme";
import {
  getBestSellingProducts,
  getCategories,
  getFeaturedProducts,
  getProductsByDifficulty,
} from "@/services/catalogue.service";
import {
  Cpu,
  Wrench,
  Truck,
  ShieldCheck,
  MousePointerClick,
  PackageCheck,
  PackageSearch,
  ArrowRight,
} from "lucide-react";

const DIFFICULTY_SECTIONS = [
  {
    key: "BEGINNER" as const,
    title: "Beginner projects",
    description: "Start here if you're new to electronics — no prior experience required.",
  },
  {
    key: "INTERMEDIATE" as const,
    title: "Intermediate projects",
    description: "Ready for multi-sensor builds and wireless control? These kits step things up.",
  },
  {
    key: "ADVANCED" as const,
    title: "Advanced projects",
    description: "Full autonomous systems, computer vision, and multi-sensor stations.",
  },
];

const HOW_IT_WORKS = [
  {
    icon: PackageSearch,
    title: "Choose your kit",
    description: "Browse by difficulty, technology, or category and find the right project for you.",
  },
  {
    icon: MousePointerClick,
    title: "Order with confidence",
    description: "We check real component stock at checkout, so every kit you receive is complete.",
  },
  {
    icon: Wrench,
    title: "Build and learn",
    description: "Follow the included guide to assemble, wire, and program your kit from scratch.",
  },
  {
    icon: PackageCheck,
    title: "Track your order",
    description: "Pay cash on delivery and track your order status from your account.",
  },
];

const BENEFITS = [
  {
    icon: Cpu,
    title: "Component-level inventory",
    description: "Every kit's availability reflects real shared component stock — never oversold.",
  },
  {
    icon: ShieldCheck,
    title: "Curated, tested builds",
    description: "Every kit is designed and verified to be technically complete and beginner-safe.",
  },
  {
    icon: Truck,
    title: "Cash on delivery",
    description: "Pay when your kit arrives — available across Pakistan.",
  },
];

export default async function HomePage() {
  const [featured, categories, bestSellers, beginner, intermediate, advanced] = await Promise.all([
    getFeaturedProducts(4),
    getCategories(),
    getBestSellingProducts(4),
    getProductsByDifficulty("BEGINNER", 3),
    getProductsByDifficulty("INTERMEDIATE", 3),
    getProductsByDifficulty("ADVANCED", 3),
  ]);

  const difficultyData = {
    BEGINNER: beginner,
    INTERMEDIATE: intermediate,
    ADVANCED: advanced,
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <HeroBackground />
        <Container className="relative py-24 sm:py-32">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
              STEM project kits
            </p>
            <h1 className="text-balance mt-5 text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              Build Beyond the <span className="text-accent">Tutorial</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Complete Arduino, ESP32, and Raspberry Pi project kits with real component-level
              inventory — every kit you order is verified buildable before it ships.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/products" size="lg">
                Shop all kits
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/about" size="lg" variant="outline">
                How it works
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-16 sm:py-24">
        <SectionHeading
          eyebrow="Featured"
          title="Featured kits"
          description="Our most popular, best-rounded project kits to get you building today."
          action={
            <ButtonLink href="/products" variant="outline" size="sm">
              View all kits
            </ButtonLink>
          }
        />
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>

      <section className="border-y border-border bg-background-elevated py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Categories" title="Shop by category" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => {
              const theme = getCategoryTheme(category.slug);
              const Icon = theme.Icon;
              return (
                <a
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="group flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-glow)]"
                >
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-full ring-1 ring-inset transition-transform duration-200 group-hover:scale-105"
                    style={{
                      color: theme.accent,
                      background: theme.accentSoft,
                      borderColor: theme.accent,
                    }}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="text-sm font-medium text-foreground group-hover:text-accent">
                    {category.name}
                  </span>
                </a>
              );
            })}
          </div>
        </Container>
      </section>

      {DIFFICULTY_SECTIONS.map((section) => {
        const items = difficultyData[section.key];
        if (items.length === 0) return null;
        return (
          <Container key={section.key} className="py-16 sm:py-24">
            <SectionHeading title={section.title} description={section.description} />
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </Container>
        );
      })}

      <section className="border-y border-border bg-background-elevated py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Process" title="How it works" />
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.title} className="relative flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent ring-1 ring-inset ring-accent/25">
                  <step.icon className="h-5 w-5" />
                </div>
                <span className="absolute right-0 top-0 font-mono text-3xl font-bold text-white/5">
                  0{i + 1}
                </span>
                <h3 className="font-semibold text-foreground">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-16 sm:py-24">
        <SectionHeading eyebrow="Why ProtoNest" title="Built for real learning" />
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="flex flex-col gap-3 rounded-[var(--radius-card-lg)] border border-border bg-surface p-6"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent ring-1 ring-inset ring-accent/25">
                <benefit.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-foreground">{benefit.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{benefit.description}</p>
            </div>
          ))}
        </div>
      </Container>

      {bestSellers.length > 0 && (
        <section className="border-y border-border bg-background-elevated py-16 sm:py-24">
          <Container>
            <SectionHeading eyebrow="Popular" title="Best-selling kits" />
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 100% at 50% 100%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)",
          }}
        />
        <Container className="relative flex flex-col items-center gap-4 py-20 text-center sm:py-28">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Ready to build your next project?
          </h2>
          <p className="max-w-xl text-muted">
            Browse the full catalogue and find a kit that matches your skill level and interests.
          </p>
          <ButtonLink href="/products" size="lg" className="mt-2">
            Shop all kits
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}
