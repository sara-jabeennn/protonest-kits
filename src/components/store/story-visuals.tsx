"use client";

import { motion } from "motion/react";
import { ProductImage } from "@/components/store/product-image";
import { DIFFICULTY_LABELS, cn } from "@/lib/utils";

type StoryProduct = {
  id: string;
  slug: string;
  name: string;
  images: string[];
  difficulty: string;
  category: string;
  technologies: string[];
  estimatedBuildHours: number;
};

type StoryComponent = {
  id: string;
  name: string;
  quantityRequired: number;
};

/**
 * Stage 1 — "Choose": the selected kit large and legible on one side, its real name/category/
 * difficulty/build-time on the other, with two genuine alternative kits underneath as a compact
 * "or choose" strip. Never a full-height empty card around a tiny thumbnail.
 */
export function StoryChooseVisual({
  products,
  selectedId,
}: {
  products: StoryProduct[];
  selectedId: string;
}) {
  const selected = products.find((p) => p.id === selectedId) ?? products[0];
  const alternatives = products.filter((p) => p.id !== selected?.id).slice(0, 2);

  if (!selected) return null;

  return (
    <motion.div
      className="flex h-full w-full flex-col gap-4 bg-image-canvas p-6 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-1 gap-5 sm:gap-6">
        <div className="relative h-full w-[52%] shrink-0 overflow-hidden rounded-[var(--radius-card)] border-2 border-accent">
          <ProductImage
            images={selected.images}
            slug={selected.slug}
            alt={selected.name}
            sizes="360px"
            imageClassName="object-contain p-4"
          />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-accent px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent-foreground">
            Selected
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-3">
          <p className="truncate text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/50">
            {selected.category}
          </p>
          <h4 className="font-display text-2xl leading-[1.1] text-dark-text-on-light sm:text-3xl">
            {selected.name}
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border-light px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/70">
              {DIFFICULTY_LABELS[selected.difficulty] ?? selected.difficulty}
            </span>
            {selected.estimatedBuildHours > 0 && (
              <span className="rounded-full border border-border-light px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/70">
                ~{selected.estimatedBuildHours}h build
              </span>
            )}
          </div>
          {selected.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selected.technologies.slice(0, 3).map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-dark-text-on-light/[0.05] px-2 py-0.5 text-[10px] font-medium text-dark-text-on-light/60"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {alternatives.length > 0 && (
        <div className="flex shrink-0 items-center gap-3 border-t border-border-light pt-3.5">
          <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/40">
            Or choose
          </span>
          <div className="flex flex-1 gap-2.5">
            {alternatives.map((alt) => (
              <div
                key={alt.id}
                className="flex flex-1 items-center gap-2 rounded-[var(--radius-card)] border border-border-light px-2 py-1.5"
              >
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[6px] bg-image-canvas">
                  <ProductImage
                    images={alt.images}
                    slug={alt.slug}
                    alt={alt.name}
                    sizes="72px"
                    imageClassName="object-contain p-1"
                  />
                </div>
                <span className="truncate text-[11px] font-medium text-dark-text-on-light/70">{alt.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Stage 2 — "Build": the real product photo is the visual focus (large, centered, corner-braced
 * like a technical stage), annotated with two genuine BOM leader-line callouts. A slim strip along
 * the bottom names the remaining components and shows a restrained assembly-progress line — never
 * a checklist tall enough to compete with the photo for the panel.
 */
export function StoryBuildVisual({
  product,
  components,
}: {
  product: { slug: string; name: string; images: string[] };
  components: StoryComponent[];
}) {
  const [primary, secondary, ...rest] = components;

  return (
    <motion.div
      className="relative flex h-full w-full flex-col bg-image-canvas p-6 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="circuit-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />

      <div className="relative flex-1">
        <div
          className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 opacity-40"
          style={{ borderColor: "var(--accent)" }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 opacity-40"
          style={{ borderColor: "var(--accent)" }}
          aria-hidden
        />

        <div className="relative mx-auto h-full w-full max-w-[78%]">
          <ProductImage
            images={product.images}
            slug={product.slug}
            alt={product.name}
            sizes="420px"
            imageClassName="object-contain p-2"
            className="bg-transparent"
          />
        </div>

        {primary && (
          <div className="absolute left-0 top-0 max-w-[36%]">
            <motion.div
              className="h-px w-8 bg-accent"
              style={{ transformOrigin: "left" }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            />
            <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/50">
              Component
            </p>
            <p className="text-xs font-semibold text-dark-text-on-light">{primary.name}</p>
          </div>
        )}

        {secondary && (
          <div className="absolute right-0 top-0 max-w-[36%] text-right">
            <motion.div
              className="ml-auto h-px w-8 bg-accent"
              style={{ transformOrigin: "right" }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
            />
            <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/50">
              Component
            </p>
            <p className="text-xs font-semibold text-dark-text-on-light">{secondary.name}</p>
          </div>
        )}
      </div>

      <div className="relative shrink-0 border-t border-border-light pt-3.5">
        <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/50">
          <span>Assembly</span>
          <span>{components.length} components</span>
        </div>
        <div className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-border-light">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: "68%" }}
            transition={{ duration: 0.7, delay: 0.15 }}
          />
        </div>
        {rest.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {rest.slice(0, 4).map((c) => (
              <span
                key={c.id}
                className="rounded-full border border-border-light bg-image-canvas px-2 py-1 text-[10px] font-medium text-dark-text-on-light/70"
              >
                {c.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function inputCaption(name: string) {
  const n = name.toLowerCase();
  if (n.includes("motion") || n.includes("pir")) return "Detects motion";
  if (n.includes("button") || n.includes("switch")) return "Detects a press";
  if (n.includes("touch")) return "Detects touch";
  if (n.includes("sensor")) return "Senses the environment";
  return "Feeds data in";
}

function outputCaption(name: string) {
  const n = name.toLowerCase();
  if (n.includes("camera")) return "Captures footage";
  if (n.includes("buzzer") || n.includes("speaker")) return "Sounds an alert";
  if (n.includes("led") || n.includes("light") || n.includes("display") || n.includes("screen")) return "Shows a signal";
  if (n.includes("motor") || n.includes("servo")) return "Creates motion";
  return "Acts on the signal";
}

function FlowNode({
  role,
  items,
  captions,
  emphasis = false,
}: {
  role: string;
  items: StoryComponent[];
  captions: (name: string) => string;
  emphasis?: boolean;
}) {
  if (items.length === 0) return <div className="flex-1" />;

  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <p
        className={cn(
          "text-[9px] font-medium uppercase tracking-wide",
          emphasis ? "text-accent" : "text-dark-text-on-light/40"
        )}
      >
        {role}
      </p>
      <div className="flex flex-col items-center gap-2">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col items-center gap-1 text-center">
            <div
              className={cn(
                "rounded-[var(--radius-card)] border px-3 py-2 shadow-sm",
                emphasis ? "border-accent bg-dark-text-on-light" : "border-border-light bg-image-canvas"
              )}
            >
              <span
                className={cn(
                  "block max-w-[7rem] text-[10px] font-medium leading-snug sm:text-[11px]",
                  emphasis ? "text-image-canvas" : "text-dark-text-on-light"
                )}
              >
                {item.name}
              </span>
            </div>
            <span className="max-w-[6.5rem] text-[9px] leading-snug text-dark-text-on-light/45">
              {captions(item.name)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlowArrow() {
  return (
    <div className="flex w-6 shrink-0 items-center justify-center sm:w-10">
      <motion.div
        className="h-px w-full bg-accent/50"
        style={{ transformOrigin: "left" }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      />
    </div>
  );
}

/**
 * Stage 3 — "Understand": a real input → controller → output signal-flow diagram built from the
 * kit's actual BOM roles (matched by keyword against real component names in `page.tsx`, never
 * invented). Passive/supporting parts (wire packs, power adapters) are surfaced as a small count
 * rather than mis-labelled as input or output.
 */
export function StoryUnderstandVisual({
  controller,
  inputs,
  outputs,
  supporting,
}: {
  controller: StoryComponent;
  inputs: StoryComponent[];
  outputs: StoryComponent[];
  supporting: StoryComponent[];
}) {
  return (
    <motion.div
      className="relative flex h-full w-full flex-col bg-image-canvas p-6 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="circuit-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />

      <div className="relative flex flex-1 items-center justify-between gap-1 sm:gap-3">
        <FlowNode role="Input" items={inputs} captions={inputCaption} />
        {inputs.length > 0 && <FlowArrow />}
        <FlowNode role="Controller" items={[controller]} captions={() => "Runs the program"} emphasis />
        {outputs.length > 0 && <FlowArrow />}
        <FlowNode role="Output" items={outputs} captions={outputCaption} />
      </div>

      <div className="relative shrink-0 border-t border-border-light pt-3.5">
        <p className="max-w-sm text-xs leading-relaxed text-dark-text-on-light/60">
          {controller.name} reads every input and drives every output in the build — that shared
          connection is the circuit.
        </p>
        {supporting.length > 0 && (
          <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/35">
            + {supporting.length} supporting {supporting.length === 1 ? "part" : "parts"} in the box
          </p>
        )}
      </div>
    </motion.div>
  );
}
