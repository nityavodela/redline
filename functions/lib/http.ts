import { ZodSchema } from "zod";

export type Env = {
  AI: { run(modelId: string, input: Record<string, unknown>): Promise<unknown> };
  COUNTER_KV?: { get(key: string): Promise<string | null>; put(key: string, value: string): Promise<void> };
  MODEL_ID?: string;
  DAILY_CAP?: string;
  EVAL_KEY?: string;
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export async function parseJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new Error("The request is not valid JSON.");
  }
}

export function friendlyError(message: string, status = 400): Response {
  return json({ error: message }, status);
}

export async function checkDailyCap(request: Request, env: Env): Promise<Response | null> {
  if (request.headers.get("X-Eval-Key") && env.EVAL_KEY && request.headers.get("X-Eval-Key") === env.EVAL_KEY) return null;
  const cap = Number(env.DAILY_CAP ?? "50");
  const safeCap = Number.isFinite(cap) && cap >= 0 ? Math.floor(cap) : 50;
  if (!env.COUNTER_KV) return null;
  const date = new Date().toISOString().slice(0, 10);
  const key = `redline-daily:${date}`;
  const raw = await env.COUNTER_KV.get(key);
  const count = Number(raw ?? "0");
  if (count >= safeCap) return friendlyError("The demo has reached its daily limit. Please try again tomorrow.", 429);
  await env.COUNTER_KV.put(key, String(count + 1));
  return null;
}

export function parseModelJson(text: string): unknown {
  const stripped = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  return JSON.parse(stripped);
}

export async function validateWithRetry(
  produce: () => Promise<unknown>,
  schema: ZodSchema
): Promise<{ ok: true; data: unknown } | { ok: false }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await produce();
      return { ok: true, data: schema.parse(result) };
    } catch {
      // Retry once, then return a friendly API error.
    }
  }
  return { ok: false };
}
