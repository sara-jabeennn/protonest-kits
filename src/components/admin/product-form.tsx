"use client";

import { useActionState, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Plus, Trash2 } from "lucide-react";
import { Label, Input, Textarea, Select, FieldError, FormError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import type { ProductActionState } from "@/features/admin/product-actions";

const initialState: ProductActionState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? "Saving..." : label}
    </Button>
  );
}

type BomRow = { componentId: string; quantityRequired: number };

export function ProductForm({
  action,
  categories,
  components,
  product,
  submitLabel = "Create product",
}: {
  action: (state: ProductActionState, formData: FormData) => Promise<ProductActionState>;
  categories: { id: string; name: string }[];
  components: { id: string; name: string; unit: string }[];
  product?: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    shortDescription: string;
    description: string;
    price: unknown;
    compareAtPrice: unknown;
    categoryId: string;
    difficulty: string;
    estimatedBuildHours: unknown;
    technologies: string[];
    learningOutcomes: string[];
    specifications: unknown;
    images: string[];
    isFeatured: boolean;
    isActive: boolean;
    components: { componentId: string; quantityRequired: number }[];
  };
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, initialState);
  const router = useRouter();

  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [newImage, setNewImage] = useState("");

  const [bomRows, setBomRows] = useState<BomRow[]>(product?.components ?? []);
  const [newComponentId, setNewComponentId] = useState("");
  const [newQuantity, setNewQuantity] = useState(1);

  const componentById = useMemo(() => new Map(components.map((c) => [c.id, c])), [components]);
  const availableComponents = components.filter((c) => !bomRows.some((r) => r.componentId === c.id));

  const specsDefault = product?.specifications
    ? Object.entries(product.specifications as Record<string, string>)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n")
    : "";

  function addComponent() {
    if (!newComponentId) return;
    setBomRows((rows) => [...rows, { componentId: newComponentId, quantityRequired: newQuantity }]);
    setNewComponentId("");
    setNewQuantity(1);
  }

  function removeComponent(componentId: string) {
    setBomRows((rows) => rows.filter((r) => r.componentId !== componentId));
  }

  function updateQuantity(componentId: string, quantity: number) {
    setBomRows((rows) => rows.map((r) => (r.componentId === componentId ? { ...r, quantityRequired: quantity } : r)));
  }

  function addImage() {
    if (!newImage.trim()) return;
    setImages((imgs) => [...imgs, newImage.trim()]);
    setNewImage("");
  }

  async function handleSubmit(formData: FormData) {
    formData.set("imagesJson", JSON.stringify(images));
    formData.set("componentsJson", JSON.stringify(bomRows));
    return formAction(formData);
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-8">
      {product && <input type="hidden" name="id" value={product.id} />}
      <FormError>{state.error}</FormError>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Basic information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={product?.name} required />
            <FieldError>{state.fieldErrors?.name}</FieldError>
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={product?.slug} required />
            <FieldError>{state.fieldErrors?.slug}</FieldError>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="sku">SKU</Label>
            <Input id="sku" name="sku" defaultValue={product?.sku} required />
            <FieldError>{state.fieldErrors?.sku}</FieldError>
          </div>
          <div>
            <Label htmlFor="categoryId">Category</Label>
            <Select id="categoryId" name="categoryId" defaultValue={product?.categoryId} required>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <FieldError>{state.fieldErrors?.categoryId}</FieldError>
          </div>
          <div>
            <Label htmlFor="difficulty">Difficulty</Label>
            <Select id="difficulty" name="difficulty" defaultValue={product?.difficulty ?? "BEGINNER"} required>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="shortDescription">Short description</Label>
          <Textarea id="shortDescription" name="shortDescription" defaultValue={product?.shortDescription} required />
          <FieldError>{state.fieldErrors?.shortDescription}</FieldError>
        </div>
        <div>
          <Label htmlFor="description">Full description</Label>
          <Textarea id="description" name="description" className="min-h-40" defaultValue={product?.description} required />
          <FieldError>{state.fieldErrors?.description}</FieldError>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Pricing &amp; build info</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="price">Price (PKR)</Label>
            <Input id="price" name="price" type="number" min={0} step="0.01" defaultValue={product ? String(product.price) : undefined} required />
            <FieldError>{state.fieldErrors?.price}</FieldError>
          </div>
          <div>
            <Label htmlFor="compareAtPrice">Compare-at price (optional)</Label>
            <Input
              id="compareAtPrice"
              name="compareAtPrice"
              type="number"
              min={0}
              step="0.01"
              defaultValue={product?.compareAtPrice ? String(product.compareAtPrice) : ""}
            />
          </div>
          <div>
            <Label htmlFor="estimatedBuildHours">Estimated build hours</Label>
            <Input
              id="estimatedBuildHours"
              name="estimatedBuildHours"
              type="number"
              min={0}
              step="0.5"
              defaultValue={product ? String(product.estimatedBuildHours) : undefined}
              required
            />
            <FieldError>{state.fieldErrors?.estimatedBuildHours}</FieldError>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Content</h2>
        <div>
          <Label htmlFor="technologies">Technologies (comma separated)</Label>
          <Input id="technologies" name="technologies" defaultValue={product?.technologies.join(", ")} placeholder="Arduino, C++, IoT" />
        </div>
        <div>
          <Label htmlFor="learningOutcomes">Learning outcomes (one per line)</Label>
          <Textarea id="learningOutcomes" name="learningOutcomes" defaultValue={product?.learningOutcomes.join("\n")} />
        </div>
        <div>
          <Label htmlFor="specifications">Technical specifications (one &quot;Key: Value&quot; per line)</Label>
          <Textarea id="specifications" name="specifications" defaultValue={specsDefault} placeholder={"Microcontroller: Arduino Uno R3\nPower Input: 5V via USB"} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Images</h2>
        <div className="flex gap-2">
          <Input
            value={newImage}
            onChange={(e) => setNewImage(e.target.value)}
            placeholder="/images/products/example-1.svg"
          />
          <Button type="button" variant="outline" onClick={addImage}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
        <ul className="flex flex-col gap-2">
          {images.map((img, i) => (
            <li key={img + i} className="flex items-center justify-between rounded-[var(--radius-card)] border border-border px-3 py-2 text-sm">
              <span className="truncate text-foreground">{img}</span>
              <button
                type="button"
                onClick={() => setImages((imgs) => imgs.filter((_, idx) => idx !== i))}
                className="text-muted hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        {state.fieldErrors?.images && <p className="text-sm text-danger">{state.fieldErrors.images}</p>}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Bill of Materials</h2>
        <p className="text-sm text-muted">
          Select the components this kit requires and how many of each are needed to build one unit.
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-48">
            <Label htmlFor="newComponent">Component</Label>
            <Select id="newComponent" value={newComponentId} onChange={(e) => setNewComponentId(e.target.value)}>
              <option value="">Select component</option>
              {availableComponents.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-28">
            <Label htmlFor="newQuantity">Quantity</Label>
            <Input
              id="newQuantity"
              type="number"
              min={1}
              value={newQuantity}
              onChange={(e) => setNewQuantity(Number(e.target.value) || 1)}
            />
          </div>
          <Button type="button" variant="outline" onClick={addComponent} disabled={!newComponentId}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>

        <ul className="flex flex-col gap-2">
          {bomRows.map((row) => {
            const component = componentById.get(row.componentId);
            return (
              <li
                key={row.componentId}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border px-3 py-2 text-sm"
              >
                <span className="text-foreground">{component?.name ?? "Unknown component"}</span>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    min={1}
                    value={row.quantityRequired}
                    onChange={(e) => updateQuantity(row.componentId, Number(e.target.value) || 1)}
                    className="w-20"
                  />
                  <span className="text-muted">{component?.unit}</span>
                  <button type="button" onClick={() => removeComponent(row.componentId)} className="text-muted hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {bomRows.length === 0 && <p className="text-sm text-muted">No components added yet.</p>}
        {state.fieldErrors?.components && <p className="text-sm text-danger">{state.fieldErrors.components}</p>}
      </section>

      <section className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="h-4 w-4 rounded border-border accent-accent" />
          Feature on homepage
        </label>
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="h-4 w-4 rounded border-border accent-accent" />
          Active (visible on storefront)
        </label>
      </section>

      <div className="flex items-center gap-3">
        <SubmitButton label={submitLabel} />
        {state.success && <span className="text-sm text-success">Saved.</span>}
        <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
