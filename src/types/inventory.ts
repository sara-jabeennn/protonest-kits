export type Bottleneck = {
  componentId: string;
  componentName: string;
  quantityRequired: number;
  stockQuantity: number;
  possibleUnits: number;
};

export type BuildableInfo = {
  productId: string;
  buildableQuantity: number;
  bottleneck: Bottleneck | null;
};

export type ComponentRequirement = {
  componentId: string;
  componentName: string;
  quantityRequired: number;
};

export type CartLikeItem = {
  productId: string;
  quantity: number;
};

export type LowStockComponent = {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  reorderLevel: number;
  unit: string;
  affectedProductCount: number;
};
