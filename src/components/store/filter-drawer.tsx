"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Select, Input } from "@/components/ui/form";

export function FilterDrawer({ technologies }: { technologies: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLSelectElement>(null);

  const [difficulty, setDifficulty] = useState(searchParams.get("difficulty") ?? "");
  const [technology, setTechnology] = useState(searchParams.get("technology") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");

  const activeCount = [difficulty, technology, minPrice, maxPrice, inStock ? "1" : ""].filter(
    Boolean
  ).length;

  useEffect(() => {
    if (!open) return;
    document.body.classList.add("scroll-locked");
    firstFieldRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("scroll-locked");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function apply() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    const setOrDelete = (key: string, value: string) => {
      if (value) params.set(key, value);
      else params.delete(key);
    };
    setOrDelete("difficulty", difficulty);
    setOrDelete("technology", technology);
    setOrDelete("minPrice", minPrice);
    setOrDelete("maxPrice", maxPrice);
    if (inStock) params.set("inStock", "true");
    else params.delete("inStock");

    router.push(`/products?${params.toString()}`);
    setOpen(false);
  }

  function clear() {
    setDifficulty("");
    setTechnology("");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    const params = new URLSearchParams(searchParams.toString());
    for (const key of ["difficulty", "technology", "minPrice", "maxPrice", "inStock", "page"]) {
      params.delete(key);
    }
    router.push(`/products?${params.toString()}`);
    setOpen(false);
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
        <SlidersHorizontal className="h-4 w-4" />
        Filters
        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-foreground">
            {activeCount}
          </span>
        )}
      </Button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Filter kits"
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto border-l border-border bg-background-elevated shadow-2xl"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between border-b border-border px-6 py-5">
                <h2 className="text-base font-semibold text-foreground">Filters</h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close filters"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-white/8 hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
                <div>
                  <Label htmlFor="drawer-difficulty">Difficulty</Label>
                  <Select
                    id="drawer-difficulty"
                    ref={firstFieldRef}
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="">All levels</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="drawer-technology">Technology</Label>
                  <Select id="drawer-technology" value={technology} onChange={(e) => setTechnology(e.target.value)}>
                    <option value="">All technologies</option>
                    {technologies.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label>Price range (PKR)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={0}
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <span className="text-muted-2">–</span>
                    <Input
                      type="number"
                      min={0}
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-card)] border border-border px-4 py-3 text-sm font-medium text-foreground">
                  In stock / buildable only
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="h-4 w-4 rounded border-border-strong accent-accent"
                  />
                </label>
              </div>

              <div className="flex gap-3 border-t border-border px-6 py-5">
                <Button variant="ghost" onClick={clear} className="flex-1">
                  Clear
                </Button>
                <Button onClick={apply} className="flex-1">
                  Show results
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
