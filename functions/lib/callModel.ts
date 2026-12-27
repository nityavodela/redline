export type CallModelOptions = {
  ai: {
    run(modelId: string, input: Record<string, unknown>): Promise<unknown>;
  };
  modelId: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: "json_object";
};

export async function callModel(messages: Array<{ role: "system" | "user" | "assistant"; content: string }>, options: CallModelOptions): Promise<string> {
  const input: Record<string, unknown> = {
    messages,
    temperature: options.temperature ?? 0.2,
    max_tokens: options.maxTokens ?? 1800
  };
  if (options.responseFormat) {
    input.response_format = { type: "json_object" };
  }
  const result = await options.ai.run(options.modelId, input) as { response?: string | Record<string, unknown>; result?: string | Record<string, unknown> };
  const value = result.response ?? result.result ?? result;
  return typeof value === "string" ? value : JSON.stringify(value);
}
