import { describe, expect, it } from "vitest";
import { tierToPath } from "../functions/lib/routing";

describe("tierToPath", () => {
  it("maps every tier", () => {
    expect(tierToPath("Minimal")).toBe("Ship");
    expect(tierToPath("Limited")).toBe("Ship with mitigations");
    expect(tierToPath("High")).toBe("Strengthen first");
    expect(tierToPath("Unacceptable")).toBe("Redesign before building");
  });
});
