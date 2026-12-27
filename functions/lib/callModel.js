export async function callModel(messages, options) {
    const input = {
        messages,
        temperature: options.temperature ?? 0.2,
        max_tokens: options.maxTokens ?? 1800
    };
    if (options.responseFormat) {
        input.response_format = { type: "json_object" };
    }
    const result = await options.ai.run(options.modelId, input);
    const value = result.response ?? result.result ?? result;
    return typeof value === "string" ? value : JSON.stringify(value);
}
