export type Prompts = {
  does: string;
  users: string;
  decisions: string;
  data: string;
  extra?: string;
};

export type KeyFacts = {
  what: string;
  who_uses: string;
  affected_people: string;
  decisions_influenced: string;
  data_used: string;
  human_review: "yes" | "no" | "unclear";
};

export type UnderstandOutput = {
  restatement: string;
  key_facts: KeyFacts;
  clarifying_questions: Array<{ id: string; question: string; options: string[] }>;
};

export type Brief = {
  tier: "Minimal" | "Limited" | "High" | "Unacceptable";
  summary: string;
  dimensions: Array<{
    id: "bias_fairness" | "privacy_data" | "transparency" | "safety_misuse" | "human_oversight" | "reliability_accuracy";
    label: string;
    rating: "Low" | "Medium" | "High";
    reason: string;
    mitigation: string;
    citations: [];
  }>;
  confidence: { level: "High" | "Medium" | "Low"; note: string };
  needs_team_discussion: boolean;
  discussion_reason: string | null;
  assumptions: string[];
  what_would_change_rating: Array<{ if: string; then: string }>;
  team_questions: string[];
};
