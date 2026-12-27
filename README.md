# Redline

Redline is a stage 1 baseline AI risk review tool for product teams. It restates a feature description, asks focused fact checks, and creates a one-page product risk brief.

## Stack

- React, Vite, and TypeScript
- Cloudflare Pages Functions under `functions/api`
- Cloudflare Workers AI through the `AI` binding
- Cloudflare KV for the global daily request counter
- Zod validation in `functions/lib/schemas.ts`

There is no retrieval, RAG, accounts, history, PII redaction, news, embeddings, or saved user data.

## Model choice

The default model is:

`@cf/meta/llama-3.1-8b-instruct-fp8-fast`

It is an instruction-following text model in the Workers AI model catalog. It appears in the Workers AI pricing table and supports JSON mode according to Cloudflare's JSON mode documentation. It uses the normal Workers AI free allocation and is not in Cloudflare's list of models that require a paid billing method or prepaid AI Gateway credits. Set `MODEL_ID` to change it later.

Workers AI includes 10,000 Neurons per day on the Free plan. Cloudflare may change model availability and pricing; confirm the model on the account dashboard before deploying.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment examples:

   ```bash
   cp .env.example .env
   cp .dev.vars.example .dev.vars
   ```

3. Start the frontend and Pages Functions:

   ```bash
   npm run dev
   npx wrangler pages dev dist --kv COUNTER_KV --port 8788
   ```

   Run the frontend and Pages dev server in separate terminals. Vite expects Pages Functions at `/api` on port `8788`.

4. Build and run:

   ```bash
   npm run build
   npm run dev:pages
   ```

For the full Cloudflare local binding, create a KV namespace and put its ID in `wrangler.toml`, then use your real namespace:

```bash
npx wrangler kv namespace create COUNTER_KV
```

Replace `replace-with-your-kv-namespace-id` in `wrangler.toml`. The app also works locally without a KV binding; in that case `DAILY_CAP` is not enforced.

## Environment variables

- `MODEL_ID`: Workers AI model ID. Default: `@cf/meta/llama-3.1-8b-instruct-fp8-fast`
- `DAILY_CAP`: Maximum global API requests per UTC day. Default: `50`
- `EVAL_KEY`: Secret used only by the eval harness to bypass the daily cap
- `COUNTER_KV`: KV namespace binding for the UTC daily counter
- `AI`: Workers AI binding

Never commit `.env`, `.dev.vars`, KV credentials, or real eval secrets.

## Deploy

1. Create the KV namespace and update `wrangler.toml`.
2. Confirm the `AI` binding and model are available for the account.
3. Deploy:

   ```bash
   npm run build
   npx wrangler pages deploy dist
   ```

Cloudflare Pages projects can add bindings in the dashboard or in their deployment configuration. Bind:

- `AI` with binding type **Workers AI**
- `COUNTER_KV` with binding type **KV namespace**

Set `MODEL_ID`, `DAILY_CAP`, and `EVAL_KEY` as environment variables or secrets as appropriate.

## Tests

```bash
npm test
npm run build
```

## Evaluation harness

Run against local Pages Functions:

```bash
npm run build
npx wrangler pages dev dist --kv COUNTER_KV --port 8788
npm run eval -- --base-url http://127.0.0.1:8788 --runs 5
```

To use the eval bypass header, set `EVAL_KEY` in `.dev.vars` and pass:

```bash
npm run eval -- --base-url http://127.0.0.1:8788 --runs 5 --no-cap-header
```

The harness posts every case directly to `/api/assess`, so it does not call `/api/understand`. Results are written to `evals/results/<timestamp>.json` and include the model ID, prompt version, date, per-run timings, tier matches, consistency, expected-flags, and mismatches.

Edit `evals/cases.json` to revise draft expectations.

## Swapping the model provider

All model calls use `functions/lib/callModel.ts`. Keep provider behavior inside that function and pass a provider-neutral `messages` array and options. To swap providers later, update `callModel.ts` only; API schemas and routes should stay unchanged.

## Assumptions

- The simplest configuration uses a KV namespace for the global daily counter.
- The counter is global across all users and is keyed by UTC date.
- KV updates are not a hard distributed transaction. Under heavy concurrent use, the cap may be exceeded by a few requests.
- The feature description heuristic is intentionally basic. It is not a classifier and only reduces obvious off-topic or prompt-injection inputs.
- Cloudflare model availability and free-plan behavior should be confirmed in the account dashboard before production use.