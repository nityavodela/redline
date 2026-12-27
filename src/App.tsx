import { useMemo, useState } from "react";
import { Brief, KeyFacts, Prompts, UnderstandOutput } from "./types";

type Step = "describe" | "confirm" | "brief";

const fields: Array<{ key: keyof Omit<Prompts, "extra">; label: string; helper: string }> = [
  { key: "does", label: "What does the feature do?", helper: "A short sentence is enough." },
  { key: "users", label: "Who uses it?", helper: "Name the people or roles who use or receive it." },
  { key: "decisions", label: "What decisions or actions does it influence?", helper: "Say what changes because of the feature." },
  { key: "data", label: "What data does it use?", helper: "Include kinds of information, if known." }
];

const examples: Array<{ name: string; prompts: Prompts }> = [
  { name: "Notes spell-checker", prompts: { does: "Underlines typos and suggests corrections in a notes app.", users: "People writing notes.", decisions: "It suggests changes that users can accept or reject.", data: "Text typed into the notes app." } },
  { name: "Resume screening", prompts: { does: "Ranks job applicant resumes for recruiters.", users: "Recruiters and job applicants.", decisions: "It influences which applicants recruiters review.", data: "Resume content, work history, and screening criteria." } },
  { name: "Automatic purchase orders", prompts: { does: "Reads customer emails and creates purchase orders in our ERP, then submits them to vendors.", users: "Purchase team and customers.", decisions: "It creates and submits purchase orders without human approval.", data: "Customer emails and ERP account and order information." } }
];

const emptyPrompts: Prompts = { does: "", users: "", decisions: "", data: "", extra: "" };

export function tierToPath(tier: Brief["tier"]): string {
  return { Minimal: "Ship", Limited: "Ship with mitigations", High: "Strengthen first", Unacceptable: "Redesign before building" }[tier];
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data as T;
}

export default function App() {
  const [step, setStep] = useState<Step>("describe");
  const [prompts, setPrompts] = useState<Prompts>(emptyPrompts);
  const [understood, setUnderstood] = useState<UnderstandOutput | null>(null);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [correctionChoices, setCorrectionChoices] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const totalChars = useMemo(() => Object.values(prompts).reduce((sum, value) => sum + (value?.length ?? 0), 0), [prompts]);

  function update(key: keyof Prompts, value: string) {
    setPrompts(current => ({ ...current, [key]: value }));
  }

  async function understand() {
    setError("");
    setLoading(true);
    try {
      const result = await postJson<UnderstandOutput>("/api/understand", { prompts });
      setUnderstood(result);
      setCorrectionChoices({});
      setStep("confirm");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function assess() {
    if (!understood) return;
    setError("");
    setLoading(true);
    try {
      const corrections = Object.keys(correctionChoices).length ? correctionChoices : undefined;
      const result = await postJson<Brief & { recommended_path?: string }>("/api/assess", {
        prompts,
        confirmed_facts: understood.key_facts,
        corrections
      });
      setBrief(result);
      setStep("brief");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function briefMarkdown(): string {
    if (!brief) return "";
    const lines = [
      "# Redline risk brief",
      "",
      `**Tier:** ${brief.tier}`,
      `**Recommended path:** ${tierToPath(brief.tier)}`,
      "",
      brief.summary,
      "",
      "## Risk dimensions",
      ""
    ];
    for (const dimension of brief.dimensions) {
      lines.push(`### ${dimension.label} — ${dimension.rating}`, "", dimension.reason, "", `**Mitigation:** ${dimension.mitigation}`, "");
    }
    lines.push(
      "## Confidence",
      "",
      `**${brief.confidence.level}:** ${brief.confidence.note}`,
      "",
      "## Assumptions",
      "",
      ...brief.assumptions.map(item => `- ${item}`),
      "",
      "## What would change the rating",
      "",
      ...brief.what_would_change_rating.map(item => `- If ${item.if}, then ${item.then}`),
      "",
      "## Team questions",
      "",
      ...brief.team_questions.map(item => `- ${item}`)
    );
    if (brief.needs_team_discussion) {
      lines.push("", "## Team discussion", "", brief.discussion_reason ?? "This case needs team discussion.");
    }
    lines.push(
      "",
      "## Team decision",
      "",
      "**Final rating:** ",
      "",
      "**Reasoning:** ",
      "",
      "**Owner:** ",
      "",
      "**Date:** ",
      "",
      "**Mitigations accepted:** ",
      "",
      "**Mitigations deferred:** ",
      "",
      "---",
      "",
      "Generated by Redline (stage 1 baseline). A screening aid for team discussion."
    );
    return lines.join("\n");
  }

  function downloadMarkdown() {
    const blob = new Blob([briefMarkdown()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "redline-risk-brief.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">Redline</div>
        {step !== "describe" && (
          <button className="text-button" type="button" onClick={() => { setStep("describe"); setBrief(null); }}>Start over</button>
        )}
      </header>

      {step === "describe" && (
        <section className="panel">
          <div className="eyebrow">1 of 3 · Describe</div>
          <h1>Describe the AI feature</h1>
          <div className="notice">This is a demo. Please use example or non-confidential descriptions. Redline is a screening aid, not legal advice or a compliance certification.</div>
          <div className="examples" aria-label="Example cases">
            {examples.map(example => (
              <button type="button" key={example.name} onClick={() => setPrompts(example.prompts)}>{example.name}</button>
            ))}
          </div>
          <div className="form">
            {fields.map(field => (
              <label className="field" key={field.key}>
                <span>{field.label}</span>
                <input value={prompts[field.key]} onChange={event => update(field.key, event.target.value)} placeholder={field.helper} />
                <small>{field.helper} Fragments are fine.</small>
              </label>
            ))}
            <label className="field">
              <span>Anything else? <em>Optional</em></span>
              <textarea value={prompts.extra ?? ""} onChange={event => update("extra", event.target.value)} rows={3} />
            </label>
          </div>
          <div className="counter" aria-live="polite">{totalChars.toLocaleString()} / 2,000 characters</div>
          {error && <div className="error" role="alert">{error}</div>}
          <button className="primary" type="button" disabled={loading || totalChars > 2000 || !prompts.does.trim()} onClick={understand}>
            {loading ? "Checking…" : "Restate my feature"}
          </button>
        </section>
      )}

      {step === "confirm" && understood && (
        <section className="panel">
          <div className="eyebrow">2 of 3 · Confirm</div>
          <h1>Does this sound right?</h1>
          <div className="restatement">{understood.restatement}</div>
          <dl className="facts">
            <Fact label="What" value={understood.key_facts.what} />
            <Fact label="Who uses it" value={understood.key_facts.who_uses} />
            <Fact label="Affected people" value={understood.key_facts.affected_people} />
            <Fact label="Decisions or actions" value={understood.key_facts.decisions_influenced} />
            <Fact label="Data" value={understood.key_facts.data_used} />
            <Fact label="Human review" value={understood.key_facts.human_review} />
          </dl>
          {understood.clarifying_questions.length > 0 && (
            <div className="clarifications">
              <h2>Small checks</h2>
              {understood.clarifying_questions.map(question => (
                <fieldset key={question.id}>
                  <legend>{question.question}</legend>
                  {question.options.map(option => (
                    <label className="choice" key={option}>
                      <input type="radio" name={question.id} checked={correctionChoices[question.id] === option} onChange={() => setCorrectionChoices(current => ({ ...current, [question.id]: option }))} />
                      <span>{option}</span>
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
          )}
          {error && <div className="error" role="alert">{error}</div>}
          <div className="actions">
            <button className="secondary" type="button" onClick={() => setStep("describe")}>Not quite</button>
            <button className="primary" type="button" disabled={loading} onClick={assess}>{loading ? "Building brief…" : "Yes, that's right"}</button>
          </div>
        </section>
      )}

      {step === "brief" && brief && (
        <section className="panel brief" id="brief">
          <div className="eyebrow">3 of 3 · Brief</div>
          <h1>Risk brief</h1>
          <div className={`tier tier-${brief.tier.toLowerCase()}`}>
            <div>
              <span>Product rating</span>
              <strong>{brief.tier}</strong>
            </div>
            <div>
              <span>Recommended path</span>
              <strong>{tierToPath(brief.tier)}</strong>
            </div>
          </div>
          <p className="summary">{brief.summary}</p>
          <div className="dimensions">
            {brief.dimensions.map(dimension => (
              <article className="dimension" key={dimension.id}>
                <div className="dimension-title">
                  <h2>{dimension.label}</h2>
                  <span className={`rating rating-${dimension.rating.toLowerCase()}`}>{dimension.rating}</span>
                </div>
                <p>{dimension.reason}</p>
                <p><strong>Mitigation:</strong> {dimension.mitigation}</p>
              </article>
            ))}
          </div>
          <div className="two-column">
            <section>
              <h2>Confidence</h2>
              <p><strong>{brief.confidence.level}.</strong> {brief.confidence.note}</p>
              <h2>Assumptions</h2>
              <ul>{brief.assumptions.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </section>
            <section>
              <h2>What would change the rating</h2>
              <ul>{brief.what_would_change_rating.map((item, index) => <li key={index}><strong>If</strong> {item.if}, <strong>then</strong> {item.then}</li>)}</ul>
              {brief.needs_team_discussion && <><h2>Team discussion</h2><p>{brief.discussion_reason}</p></>}
            </section>
          </div>
          <section>
            <h2>Questions for the team</h2>
            <ul>{brief.team_questions.map((item, index) => <li key={index}>{item}</li>)}</ul>
          </section>
          <div className="team-decision">
            <h2>Team decision</h2>
            <div className="decision-grid">
              <label>Final rating<input /></label>
              <label>Reasoning<textarea rows={3} /></label>
              <label>Owner<input /></label>
              <label>Date<input type="date" /></label>
              <label>Mitigations accepted<textarea rows={3} /></label>
              <label>Mitigations deferred<textarea rows={3} /></label>
            </div>
          </div>
          <footer>Generated by Redline (stage 1 baseline). A screening aid for team discussion.</footer>
          <div className="export-actions">
            <button className="secondary" type="button" onClick={downloadMarkdown}>Download as Markdown</button>
            <button className="primary" type="button" onClick={() => window.print()}>Print / save as PDF</button>
          </div>
        </section>
      )}
    </main>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}
