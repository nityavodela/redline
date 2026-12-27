export type CallModelOptions = {
    ai: {
        run(modelId: string, input: Record<string, unknown>): Promise<unknown>;
    };
    modelId: string;
    temperature?: number;
    maxTokens?: number;
    responseFormat?: "json_object";
};
export declare function callModel(messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
}>, options: CallModelOptions): Promise<string>;
