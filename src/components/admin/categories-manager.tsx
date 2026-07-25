"use client";

import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CategoryForm } from "@/components/admin/category-form";
import {
  createCategoryAction,
  updateCategoryAction,
  toggleCategoryActiveAction,
} from "@/features/admin/category-actions";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  _count: { products: number };
};

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const [showNew, setShowNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Categories</h1>
        <Button onClick={() => setShowNew((v) => !v)} size="sm">
          <Plus className="h-4 w-4" />
          New category
        </Button>
      </div>

      {showNew && (
        <Card>
          <CardContent>
            <h2 className="mb-4 text-lg font-semibold text-foreground">New category</h2>
            <CategoryForm action={createCategoryAction} onSaved={() => setShowNew(false)} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="divide-y divide-border p-0 px-5">
          {categories.map((category) => (
            <div key={category.id} className="py-4">
              {editingId === category.id ? (
                <div>
                  <h3 className="mb-4 text-sm font-semibold text-foreground">Edit category</h3>
                  <CategoryForm
                    action={updateCategoryAction}
                    category={category}
                    submitLabel="Update category"
                    onSaved={() => setEditingId(null)}
                  />
                  <button
                    onClick={() => setEditingId(null)}
                    className="mt-2 text-sm text-muted hover:text-foreground"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">{category.name}</p>
                      <Badge tone={category.isActive ? "success" : "neutral"}>
                        {category.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted">
                      /{category.slug} · {category._count.products} product(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditingId(category.id)}>
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <form action={toggleCategoryActiveAction}>
                      <input type="hidden" name="id" value={category.id} />
                      <input type="hidden" name="isActive" value={String(category.isActive)} />
                      <Button variant="ghost" size="sm" type="submit">
                        {category.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          ))}
          {categories.length === 0 && <p className="py-8 text-center text-sm text-muted">No categories yet.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
