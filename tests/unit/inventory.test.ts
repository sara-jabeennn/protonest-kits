import { describe, expect, it } from "vitest";
import { computeBuildableFromRows, combineComponentRequirements } from "@/services/inventory.service";

describe("computeBuildableFromRows", () => {
  it("matches the worked example from the project brief", () => {
    // Smart Parking System Kit-style BOM.
    const result = computeBuildableFromRows("product-1", [
      { quantityRequired: 1, component: { id: "arduino", name: "Arduino Uno", stockQuantity: 20 } },
      { quantityRequired: 1, component: { id: "hcsr04", name: "HC-SR04", stockQuantity: 15 } },
    ]);
    expect(result.buildableQuantity).toBe(15);
    expect(result.bottleneck?.componentId).toBe("hcsr04");
  });

  it("identifies the correct bottleneck for the Robotics Car Kit example", () => {
    const result = computeBuildableFromRows("product-2", [
      { quantityRequired: 1, component: { id: "arduino", name: "Arduino Uno", stockQuantity: 20 } },
      { quantityRequired: 1, component: { id: "hcsr04", name: "HC-SR04", stockQuantity: 15 } },
      { quantityRequired: 2, component: { id: "dcmotor", name: "DC Motor", stockQuantity: 18 } },
      { quantityRequired: 1, component: { id: "chassis", name: "Chassis", stockQuantity: 7 } },
    ]);
    expect(result.buildableQuantity).toBe(7);
    expect(result.bottleneck?.componentId).toBe("chassis");
  });

  it("floors partial units rather than rounding", () => {
    const result = computeBuildableFromRows("product-3", [
      { quantityRequired: 3, component: { id: "c1", name: "C1", stockQuantity: 10 } },
    ]);
    expect(result.buildableQuantity).toBe(3);
  });

  it("returns zero buildable quantity when a component is fully out of stock", () => {
    const result = computeBuildableFromRows("product-4", [
      { quantityRequired: 1, component: { id: "c1", name: "C1", stockQuantity: 0 } },
    ]);
    expect(result.buildableQuantity).toBe(0);
  });

  it("returns zero for a product with no BOM lines", () => {
    const result = computeBuildableFromRows("product-5", []);
    expect(result.buildableQuantity).toBe(0);
    expect(result.bottleneck).toBeNull();
  });
});

describe("combineComponentRequirements", () => {
  it("sums shared component requirements across multiple kits in a cart", () => {
    // 2x Robotics Car Kit (1 Arduino each) + 1x Smart Parking Kit (1 Arduino) = 3 Arduinos.
    const requirements = combineComponentRequirements([
      { componentId: "arduino", componentName: "Arduino Uno", quantityRequired: 1, quantity: 2 },
      { componentId: "arduino", componentName: "Arduino Uno", quantityRequired: 1, quantity: 1 },
      { componentId: "hcsr04", componentName: "HC-SR04", quantityRequired: 1, quantity: 2 },
      { componentId: "hcsr04", componentName: "HC-SR04", quantityRequired: 2, quantity: 1 },
    ]);

    const arduino = requirements.find((r) => r.componentId === "arduino");
    const hcsr04 = requirements.find((r) => r.componentId === "hcsr04");

    expect(arduino?.quantityRequired).toBe(3);
    expect(hcsr04?.quantityRequired).toBe(4);
  });

  it("returns an empty array for no lines", () => {
    expect(combineComponentRequirements([])).toEqual([]);
  });
});
