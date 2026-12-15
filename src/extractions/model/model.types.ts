export interface JsonObjectSchema {
  readonly type: 'object';
  readonly properties: Readonly<Record<string, unknown>>;
  readonly required: readonly string[];
  readonly additionalProperties: boolean;
}

export interface ExtractionProfile<Result> {
  readonly prompt: string;
  readonly schema: JsonObjectSchema;
  readonly parse: (value: unknown) => Result;
}

interface ModelMessage {
  readonly role: 'system' | 'user';
  readonly content: string;
}

export interface ModelRequest {
  readonly model: string;
  readonly messages: readonly ModelMessage[];
  readonly response_format: {
    readonly type: 'json_schema';
    readonly json_schema: {
      readonly name: string;
      readonly strict: true;
      readonly schema: JsonObjectSchema;
    };
  };
}

export interface ModelChatCompletionResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}
