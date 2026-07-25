import type { Metadata } from "next";
import { Cpu, GraduationCap, Layers, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about ProtoNest Kits and our mission to help students and makers build real STEM projects.",
};

const VALUES = [
  {
    icon: GraduationCap,
    title: "Learning-first",
    description: "Every kit ships with clear learning outcomes, not just parts in a box.",
  },
  {
    icon: Cpu,
    title: "Component-level accuracy",
    description: "We track shared component stock in real time, so what you order is what we can build.",
  },
  {
    icon: Layers,
    title: "Progressive difficulty",
    description: "Beginner, intermediate, and advanced kits form a real learning path.",
  },
  {
    icon: ShieldCheck,
    title: "Tested builds",
    description: "Every BOM and guide is verified before a kit goes live on the store.",
  },
];

export default function AboutPage() {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">About ProtoNest Kits</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">Build Beyond the Tutorial</h1>
        <p className="mt-5 text-lg text-muted">
          ProtoNest Kits was built for students, hobbyists, and self-taught makers who want to go past
          copy-pasted tutorials and actually build working electronics, robotics, and IoT projects —
          with the confidence that every kit is technically complete when it arrives.
        </p>
      </div>

      <div className="mx-auto mt-14 max-w-4xl">
        <h2 className="text-2xl font-bold text-foreground">Why we built this differently</h2>
        <p className="mt-4 text-muted">
          Most project-kit stores track a single stock number per product. But a real electronics
          catalogue shares components across dozens of kits — the same Arduino Uno might go into a
          parking sensor kit, a robot car, and a weather station. If you sell each kit against its own
          stock count, you either oversell shared parts or hold far more inventory than you need.
        </p>
        <p className="mt-4 text-muted">
          ProtoNest Kits models every kit as a Bill of Materials against a shared component inventory.
          A kit&apos;s available quantity is always calculated live from real component stock — never a
          manually-set number that can drift out of sync with reality.
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-2">
        {VALUES.map((value) => (
          <div key={value.title} className="flex flex-col gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
              <value.icon className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-foreground">{value.title}</h3>
            <p className="text-sm text-muted">{value.description}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-16 flex max-w-3xl flex-col items-center gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-10 text-center">
        <h2 className="text-xl font-bold text-foreground">Ready to build something real?</h2>
        <ButtonLink href="/products">Browse all kits</ButtonLink>
      </div>
    </Container>
  );
}
