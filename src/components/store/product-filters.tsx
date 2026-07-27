"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label, Select, Input } from "@/components/ui/form";

type Props = {
  categories: { slug: string; name: string }[];
  technologies: string[];
};

export function ProductFilters({ categories, technologies }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [difficulty, setDifficulty] = useState(searchParams.get("difficulty") ?? "");
  const [technology, setTechnology] = useState(searchParams.get("technology") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");

  const activeCount = [category, difficulty, technology, minPrice, maxPrice, inStock ? "1" : ""].filter(
    Boolean
  ).length;

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (difficulty) params.set("difficulty", difficulty);
    if (technology) params.set("technology", technology);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (inStock) params.set("inStock", "true");
    if (sort && sort !== "newest") params.set("sort", sort);
    router.push(`/products?${params.toString()}`);
  }

  function clearAll() {
    router.push("/products");
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-border bg-background-elevated px-5 py-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal className="h-4 w-4 text-accent" />
          Filters
        </div>
        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1.5 text-xs font-semibold text-accent">
            {activeCount}
          </span>
        )}
      </div>

      <form onSubmit={applyFilters} className="flex flex-col divide-y divide-border">
        <div className="p-5">
          <Label htmlFor="sort">Sort by</Label>
          <Select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="popular">Most popular</option>
          </Select>
        </div>

        <div className="p-5">
          <Label htmlFor="category">Category</Label>
          <Select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="p-5">
          <Label htmlFor="difficulty">Difficulty</Label>
          <Select id="difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">All levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </Select>
        </div>

        <div className="p-5">
          <Label htmlFor="technology">Technology</Label>
          <Select id="technology" value={technology} onChange={(e) => setTechnology(e.target.value)}>
            <option value="">All technologies</option>
            {technologies.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>

        <div className="p-5">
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

        <label className="flex cursor-pointer items-center justify-between gap-2 p-5 text-sm font-medium text-foreground transition-colors hover:bg-white/8">
          In stock / buildable only
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="h-4 w-4 rounded border-border-strong accent-accent"
          />
        </label>

        <div className="flex flex-col gap-2 p-5">
          <Button type="submit">Apply filters</Button>
          <Button type="button" variant="ghost" onClick={clearAll}>
            Clear all
          </Button>
        </div>
      </form>
    </Card>
  );
}
