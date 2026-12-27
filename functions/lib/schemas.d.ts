import { z } from "zod";
export declare const PromptsSchema: z.ZodObject<{
    does: z.ZodString;
    users: z.ZodString;
    decisions: z.ZodString;
    data: z.ZodString;
    extra: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const UnderstandInputSchema: z.ZodObject<{
    prompts: z.ZodObject<{
        does: z.ZodString;
        users: z.ZodString;
        decisions: z.ZodString;
        data: z.ZodString;
        extra: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const KeyFactsSchema: z.ZodObject<{
    what: z.ZodString;
    who_uses: z.ZodString;
    affected_people: z.ZodString;
    decisions_influenced: z.ZodString;
    data_used: z.ZodString;
    human_review: z.ZodEnum<{
        no: "no";
        unclear: "unclear";
        yes: "yes";
    }>;
}, z.core.$strip>;
export declare const UnderstandOutputSchema: z.ZodObject<{
    restatement: z.ZodString;
    key_facts: z.ZodObject<{
        what: z.ZodString;
        who_uses: z.ZodString;
        affected_people: z.ZodString;
        decisions_influenced: z.ZodString;
        data_used: z.ZodString;
        human_review: z.ZodEnum<{
            no: "no";
            unclear: "unclear";
            yes: "yes";
        }>;
    }, z.core.$strip>;
    clarifying_questions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        question: z.ZodString;
        options: z.ZodArray<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const AssessInputSchema: z.ZodObject<{
    prompts: z.ZodObject<{
        does: z.ZodString;
        users: z.ZodString;
        decisions: z.ZodString;
        data: z.ZodString;
        extra: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    confirmed_facts: z.ZodObject<{
        what: z.ZodString;
        who_uses: z.ZodString;
        affected_people: z.ZodString;
        decisions_influenced: z.ZodString;
        data_used: z.ZodString;
        human_review: z.ZodEnum<{
            no: "no";
            unclear: "unclear";
            yes: "yes";
        }>;
    }, z.core.$strip>;
    corrections: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
export declare const DimensionSchema: z.ZodObject<{
    id: z.ZodEnum<{
        bias_fairness: "bias_fairness";
        human_oversight: "human_oversight";
        privacy_data: "privacy_data";
        reliability_accuracy: "reliability_accuracy";
        safety_misuse: "safety_misuse";
        transparency: "transparency";
    }>;
    label: z.ZodEnum<{
        [x: string]: string;
    }>;
    rating: z.ZodEnum<{
        High: "High";
        Low: "Low";
        Medium: "Medium";
    }>;
    reason: z.ZodString;
    mitigation: z.ZodString;
    citations: z.ZodArray<z.ZodNever>;
}, z.core.$strip>;
export declare const AssessOutputSchema: z.ZodObject<{
    tier: z.ZodEnum<{
        High: "High";
        Limited: "Limited";
        Minimal: "Minimal";
        Unacceptable: "Unacceptable";
    }>;
    summary: z.ZodString;
    dimensions: z.ZodArray<z.ZodObject<{
        id: z.ZodEnum<{
            bias_fairness: "bias_fairness";
            human_oversight: "human_oversight";
            privacy_data: "privacy_data";
            reliability_accuracy: "reliability_accuracy";
            safety_misuse: "safety_misuse";
            transparency: "transparency";
        }>;
        label: z.ZodEnum<{
            [x: string]: string;
        }>;
        rating: z.ZodEnum<{
            High: "High";
            Low: "Low";
            Medium: "Medium";
        }>;
        reason: z.ZodString;
        mitigation: z.ZodString;
        citations: z.ZodArray<z.ZodNever>;
    }, z.core.$strip>>;
    confidence: z.ZodObject<{
        level: z.ZodEnum<{
            High: "High";
            Low: "Low";
            Medium: "Medium";
        }>;
        note: z.ZodString;
    }, z.core.$strip>;
    needs_team_discussion: z.ZodBoolean;
    discussion_reason: z.ZodNullable<z.ZodString>;
    assumptions: z.ZodArray<z.ZodString>;
    what_would_change_rating: z.ZodArray<z.ZodObject<{
        if: z.ZodString;
        then: z.ZodString;
    }, z.core.$strip>>;
    team_questions: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
