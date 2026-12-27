import fs from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
function option(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
}
const baseUrl = (option("--base-url", "http://127.0.0.1:8788").replace(/\/$/, ""));
const runs = Number(option("--runs", "5"));
const noCapHeader = args.includes("--no-cap-header");
const evalKey = process.env.EVAL_KEY;
const modelId = process.env.MODEL_ID ?? "@cf/meta/llama-3.1-8b-instruct-fp8-fast";

const cases = JSON.parse(await fs.readFile(new URL("./cases.json", import.meta.url), "utf8"));
const results = [];
const mismatches = [];
let tierPerRunMatches = 0;
let tierRuns = 0;
let consistentCases = 0;
let expectedFlagHits = 0;
let expectedFlagChecks = 0;

for (const caseItem of cases) {
  const attempts = [];
  for (let run = 0; run < runs; run++) {
    const started = performance.now();
    const headers = { "Content-Type": "application/json" };
    if (noCapHeader && evalKey) headers["X-Eval-Key"] = evalKey;
    const body = {
      prompts: { does: caseItem.description, users: "", decisions: "", data: "" },
      confirmed_facts: {
        what: caseItem.description,
        who_uses: "unclear",
        affected_people: "unclear",
        decisions_influenced: "unclear",
        data_used: "unclear",
        human_review: "unclear"
      }
    };
    let response;
    try {
      const http = await fetch(`${baseUrl}/api/assess`, { method: "POST", headers, body: JSON.stringify(body) });
      const text = await http.text();
      response = http.ok ? JSON.parse(text) : { error: text };
    } catch (error) {
      response = { error: error instanceof Error ? error.message : "Request failed" };
    }
    const elapsedMs = Math.round(performance.now() - started);
    const dimensions = Array.isArray(response.dimensions) ? response.dimensions : [];
    attempts.push({ tier: response.tier ?? null, dimensions: dimensions.map(d => ({ id: d.id, rating: d.rating })), elapsed_ms: elapsedMs, error: response.error ?? null });
  }

  const tiers = attempts.map(attempt => attempt.tier).filter(Boolean);
  const counts = new Map();
  for (const tier of tiers) counts.set(tier, (counts.get(tier) ?? 0) + 1);
  const majorityTier = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  if (tiers.length === runs) {
    tierRuns += runs;
    tierPerRunMatches += tiers.filter(tier => tier === caseItem.expected_tier).length;
  }
  if (new Set(tiers).size === 1 && tiers[0] === caseItem.expected_tier) consistentCases++;

  for (const attempt of attempts) {
    if (attempt.tier !== caseItem.expected_tier) mismatches.push({ id: caseItem.id, description: caseItem.description, run: attempts.indexOf(attempt) + 1, expected: caseItem.expected_tier, actual: attempt.tier });
    for (const flag of caseItem.expected_flags) {
      expectedFlagChecks++;
      const dimension = attempt.dimensions.find(item => item.id === flag);
      if (dimension && ["Medium", "High"].includes(dimension.rating)) expectedFlagHits++;
    }
  }
  results.push({ id: caseItem.id, description: caseItem.description, expected_tier: caseItem.expected_tier, expected_flags: caseItem.expected_flags, majority_tier: majorityTier, runs: attempts });
}

const result = {
  date: new Date().toISOString(),
  MODEL_ID: modelId,
  PROMPT_VERSION: "stage1-baseline-v1",
  runs,
  base_url: baseUrl,
  summary: {
    tier_match_per_run_percent: tierRuns ? Math.round((tierPerRunMatches / tierRuns) * 1000) / 10 : 0,
    tier_match_majority_percent: Math.round((results.filter(item => item.majority_tier === item.expected_tier).length / cases.length) * 1000) / 10,
    consistency_percent: Math.round((consistentCases / cases.length) * 1000) / 10,
    expected_flag_hit_percent: expectedFlagChecks ? Math.round((expectedFlagHits / expectedFlagChecks) * 1000) / 10 : 100,
    mismatches
  },
  cases: results
};

const outputDir = path.join(process.cwd(), "evals", "results");
await fs.mkdir(outputDir, { recursive: true });
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const outputPath = path.join(outputDir, `${timestamp}.json`);
await fs.writeFile(outputPath, JSON.stringify(result, null, 2));

console.log(`Tier match per run: ${result.summary.tier_match_per_run_percent}%`);
console.log(`Tier match by majority: ${result.summary.tier_match_majority_percent}%`);
console.log(`Consistency: ${result.summary.consistency_percent}%`);
console.log(`Expected-flag hit rate: ${result.summary.expected_flag_hit_percent}%`);
console.log(`Wrote ${outputPath}`);
if (mismatches.length) {
  console.log("Mismatches:");
  for (const mismatch of mismatches) console.log(`- case ${mismatch.id}, run ${mismatch.run}: expected ${mismatch.expected}, got ${mismatch.actual}`);
}
