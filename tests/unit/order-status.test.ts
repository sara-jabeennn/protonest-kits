import { describe, expect, it } from "vitest";
import { isValidOrderTransition, ALLOWED_ORDER_TRANSITIONS } from "@/lib/validations/order";

describe("isValidOrderTransition", () => {
  it.each([
    ["PENDING", "CONFIRMED", true],
    ["PENDING", "CANCELLED", true],
    ["CONFIRMED", "PROCESSING", true],
    ["CONFIRMED", "CANCELLED", true],
    ["PROCESSING", "SHIPPED", true],
    ["SHIPPED", "DELIVERED", true],
  ] as const)("allows %s -> %s", (from, to, expected) => {
    expect(isValidOrderTransition(from, to)).toBe(expected);
  });

  it.each([
    ["DELIVERED", "PENDING"],
    ["SHIPPED", "PENDING"],
    ["PROCESSING", "CANCELLED"],
    ["CANCELLED", "PENDING"],
    ["DELIVERED", "CANCELLED"],
    ["PENDING", "SHIPPED"],
    ["PENDING", "DELIVERED"],
  ] as const)("rejects %s -> %s", (from, to) => {
    expect(isValidOrderTransition(from, to)).toBe(false);
  });

  it("never allows a transition back to PENDING from anywhere", () => {
    for (const from of Object.keys(ALLOWED_ORDER_TRANSITIONS)) {
      expect(isValidOrderTransition(from as never, "PENDING")).toBe(false);
    }
  });

  it("has no outgoing transitions from terminal states", () => {
    expect(ALLOWED_ORDER_TRANSITIONS.DELIVERED).toEqual([]);
    expect(ALLOWED_ORDER_TRANSITIONS.CANCELLED).toEqual([]);
  });
});
