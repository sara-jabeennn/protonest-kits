"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ComponentForm } from "@/components/admin/component-form";
import { createComponentAction } from "@/features/admin/component-actions";

type ComponentRow = {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  reorderLevel: number;
  unit: string;
  isActive: boolean;
};

export function ComponentsManager({ components }: { components: ComponentRow[] }) {
  const [showNew, setShowNew] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Components</h1>
        <Button onClick={() => setShowNew((v) => !v)} size="sm">
          <Plus className="h-4 w-4" />
          New component
        </Button>
      </div>

      {showNew && (
        <Card>
          <CardContent>
            <h2 className="mb-4 text-lg font-semibold text-foreground">New component</h2>
            <ComponentForm action={createComponentAction} onSaved={() => setShowNew(false)} showInitialStock />
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm admin-table">
            <thead className="border-b border-border bg-background text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Component</th>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Reorder level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {components.map((c) => {
                const low = c.stockQuantity <= c.reorderLevel;
                return (
                  <tr key={c.id}>
                    <td className="px-5 py-3 font-medium text-foreground">{c.name}</td>
                    <td className="px-5 py-3 text-muted">{c.sku}</td>
                    <td className="px-5 py-3">
                      {c.stockQuantity} {c.unit}
                    </td>
                    <td className="px-5 py-3 text-muted">{c.reorderLevel}</td>
                    <td className="px-5 py-3">
                      {!c.isActive ? (
                        <Badge tone="neutral">Inactive</Badge>
                      ) : low ? (
                        <Badge tone="danger">Low stock</Badge>
                      ) : (
                        <Badge tone="success">OK</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link href={`/admin/components/${c.id}`} className="text-sm font-medium text-accent hover:underline">
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {components.length === 0 && <p className="py-8 text-center text-sm text-muted">No components yet.</p>}
      </Card>
    </div>
  );
}
