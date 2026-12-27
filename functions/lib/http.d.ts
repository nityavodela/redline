import { ZodSchema } from "zod";
export type Env = {
    AI: {
        run(modelId: string, input: Record<string, unknown>): Promise<unknown>;
    };
    COUNTER_KV?: {
        get(key: string): Promise<string | null>;
        put(key: string, value: string): Promise<void>;
    };
    MODEL_ID?: string;
    DAILY_CAP?: string;
    EVAL_KEY?: string;
};
export declare function json(data: unknown, status?: number): Response;
export declare function parseJson(request: Request): Promise<unknown>;
export declare function friendlyError(message: string, status?: number): Response;
export declare function checkDailyCap(request: Request, env: Env): Promise<Response | null>;
export declare function parseModelJson(text: string): unknown;
export declare function validateWithRetry(produce: () => Promise<unknown>, schema: ZodSchema): Promise<{
    ok: true;
    data: unknown;
} | {
    ok: false;
}>;
