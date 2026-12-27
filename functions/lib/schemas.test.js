import { describe, expect, it } from "vitest";
import { AssessOutputSchema, UnderstandOutputSchema } from "./schemas";
describe("model output schemas", () => {
    it("accepts a valid understand result", () => {
        expect(UnderstandOutputSchema.safeParse({
            restatement: "It suggests corrections.",
            key_facts: { what: "Spell checker", who_uses: "writers", affected_people: "writers", decisions_influenced: "text changes", data_used: "text", human_review: "yes" },
            clarifying_questions: []
        }).success).toBe(true);
    });
    it("rejects a bad understand result", () => {
        expect(UnderstandOutputSchema.safeParse({ restatement: "", key_facts: {}, clarifying_questions: [] }).success).toBe(false);
    });
    it("accepts valid assess output", () => {
        const ids = ["bias_fairness", "privacy_data", "transparency", "safety_misuse", "human_oversight", "reliability_accuracy"];
        const labels = ["Bias and fairness", "Privacy and data", "Transparency", "Safety and misuse", "Human oversight", "Reliability and accuracy"];
        const brief = {
            tier: "Minimal",
            summary: "A simple writing aid.",
            dimensions: ids.map((id, index) => ({ id, label: labels[index], rating: "Low", reason: "The effect is easy to review.", mitigation: "Keep user review in place.", citations: [] })),
            confidence: { level: "High", note: "The feature is simple." },
            needs_team_discussion: false,
            discussion_reason: null,
            assumptions: ["Users review changes."],
            what_would_change_rating: [{ if: "It affects people automatically", then: "Raise the tier." }],
            team_questions: ["Who reviews it?", "What happens if it is wrong?", "How is it stopped?"]
        };
        expect(AssessOutputSchema.safeParse(brief).success).toBe(true);
    });
    it("rejects extra dimensions and citations", () => {
        const brief = {
            tier: "Minimal", summary: "x",
            dimensions: [], confidence: { level: "Low", note: "x" },
            needs_team_discussion: false, discussion_reason: null, assumptions: [],
            what_would_change_rating: [], team_questions: ["a", "b", "c"]
        };
        expect(AssessOutputSchema.safeParse(brief).success).toBe(false);
    });
});
