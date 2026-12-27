import { z } from "zod";
export const PromptsSchema = z.object({
    does: z.string(),
    users: z.string(),
    decisions: z.string(),
    data: z.string(),
    extra: z.string().optional()
});
export const UnderstandInputSchema = z.object({ prompts: PromptsSchema });
export const KeyFactsSchema = z.object({
    what: z.string(),
    who_uses: z.string(),
    affected_people: z.string(),
    decisions_influenced: z.string(),
    data_used: z.string(),
    human_review: z.enum(["yes", "no", "unclear"])
});
export const UnderstandOutputSchema = z.object({
    restatement: z.string().min(1),
    key_facts: KeyFactsSchema,
    clarifying_questions: z.array(z.object({
        id: z.string(),
        question: z.string(),
        options: z.array(z.string()).min(2).max(5)
    })).max(3)
});
export const AssessInputSchema = z.object({
    prompts: PromptsSchema,
    confirmed_facts: KeyFactsSchema,
    corrections: z.record(z.string(), z.string()).optional()
});
const DIMENSION_IDS = ["bias_fairness", "privacy_data", "transparency", "safety_misuse", "human_oversight", "reliability_accuracy"];
const DIMENSION_LABELS = ["Bias and fairness", "Privacy and data", "Transparency", "Safety and misuse", "Human oversight", "Reliability and accuracy"];
export const DimensionSchema = z.object({
    id: z.enum(DIMENSION_IDS),
    label: z.enum(DIMENSION_LABELS),
    rating: z.enum(["Low", "Medium", "High"]),
    reason: z.string(),
    mitigation: z.string(),
    citations: z.array(z.never()).length(0)
});
export const AssessOutputSchema = z.object({
    tier: z.enum(["Minimal", "Limited", "High", "Unacceptable"]),
    summary: z.string(),
    dimensions: z.array(DimensionSchema).length(6).superRefine((items, ctx) => {
        DIMENSION_IDS.forEach((id, index) => {
            if (items[index]?.id !== id)
                ctx.addIssue({ code: "custom", message: `Dimension ${index + 1} must be ${id}` });
            if (items[index]?.label !== DIMENSION_LABELS[index])
                ctx.addIssue({ code: "custom", message: `Dimension ${index + 1} has the wrong label` });
        });
    }),
    confidence: z.object({ level: z.enum(["High", "Medium", "Low"]), note: z.string() }),
    needs_team_discussion: z.boolean(),
    discussion_reason: z.string().nullable(),
    assumptions: z.array(z.string()),
    what_would_change_rating: z.array(z.object({ if: z.string(), then: z.string() })),
    team_questions: z.array(z.string()).min(3).max(5)
});
