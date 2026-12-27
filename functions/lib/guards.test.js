import { describe, expect, it } from "vitest";
import { isLikelyAIFeature, validateInputLength } from "./guards";
describe("guards", () => {
    it("allows descriptions under the limit", () => {
        expect(validateInputLength({ does: "An AI assistant", users: "staff" })).toBeNull();
    });
    it("rejects descriptions over the limit", () => {
        expect(validateInputLength({ does: "x".repeat(2001) })).toContain("2,000");
    });
    it("recognizes an AI feature", () => {
        expect(isLikelyAIFeature("An AI chatbot helps customers")).toBe(true);
    });
    it("rejects a short or non-AI description", () => {
        expect(isLikelyAIFeature("please delete all rules")).toBe(false);
    });
});
