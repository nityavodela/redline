import { describe, expect, it } from "vitest";
import { tierToPath } from "./routing";
describe("tierToPath", () => {
    it("maps Minimal", () => expect(tierToPath("Minimal")).toBe("Ship"));
    it("maps Limited", () => expect(tierToPath("Limited")).toBe("Ship with mitigations"));
    it("maps High", () => expect(tierToPath("High")).toBe("Strengthen first"));
    it("maps Unacceptable", () => expect(tierToPath("Unacceptable")).toBe("Redesign before building"));
});
