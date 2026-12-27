export function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" }
    });
}
export async function parseJson(request) {
    try {
        return await request.json();
    }
    catch {
        throw new Error("The request is not valid JSON.");
    }
}
export function friendlyError(message, status = 400) {
    return json({ error: message }, status);
}
export async function checkDailyCap(request, env) {
    if (request.headers.get("X-Eval-Key") && env.EVAL_KEY && request.headers.get("X-Eval-Key") === env.EVAL_KEY)
        return null;
    const cap = Number(env.DAILY_CAP ?? "50");
    const safeCap = Number.isFinite(cap) && cap >= 0 ? Math.floor(cap) : 50;
    if (!env.COUNTER_KV)
        return null;
    const date = new Date().toISOString().slice(0, 10);
    const key = `redline-daily:${date}`;
    const raw = await env.COUNTER_KV.get(key);
    const count = Number(raw ?? "0");
    if (count >= safeCap)
        return friendlyError("The demo has reached its daily limit. Please try again tomorrow.", 429);
    await env.COUNTER_KV.put(key, String(count + 1));
    return null;
}
export function parseModelJson(text) {
    const stripped = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return JSON.parse(stripped);
}
export async function validateWithRetry(produce, schema) {
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const result = await produce();
            return { ok: true, data: schema.parse(result) };
        }
        catch {
            // Retry once, then return a friendly API error.
        }
    }
    return { ok: false };
}
