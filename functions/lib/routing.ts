export function tierToPath(tier: "Minimal" | "Limited" | "High" | "Unacceptable"): string {
  const map = {
    Minimal: "Ship",
    Limited: "Ship with mitigations",
    High: "Strengthen first",
    Unacceptable: "Redesign before building"
  };
  return map[tier];
}
