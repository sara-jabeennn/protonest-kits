import { describe, expect, it } from "vitest";
import { calculateShippingFee, formatPKR, generateOrderNumber, slugify } from "@/lib/utils";

describe("calculateShippingFee", () => {
  it("charges a flat fee below the free-shipping threshold", () => {
    expect(calculateShippingFee(5000)).toBe(250);
  });

  it("is free at or above the free-shipping threshold", () => {
    expect(calculateShippingFee(15000)).toBe(0);
    expect(calculateShippingFee(20000)).toBe(0);
  });
});

describe("formatPKR", () => {
  it("formats numbers as PKR currency", () => {
    expect(formatPKR(1000)).toContain("1,000");
  });
});

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Smart Parking System Kit!")).toBe("smart-parking-system-kit");
  });
});

describe("generateOrderNumber", () => {
  it("produces a PNK-prefixed order number", () => {
    expect(generateOrderNumber()).toMatch(/^PNK-\d{8}-\d{6}$/);
  });
});
