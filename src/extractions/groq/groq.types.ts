export interface InvoiceExtraction {
  issuerName: string | null;
  invoiceNumber: string | null;
  issuedOn: string | null;
  dueOn: string | null;
  currency: string | null;
  totalAmount: string | null;
  summary: string | null;
}

export interface JsonObjectSchema {
  readonly type: 'object';
  readonly properties: Readonly<Record<string, unknown>>;
  readonly required: readonly string[];
  readonly additionalProperties: boolean;
}

interface GroqMessage {
  readonly role: 'system' | 'user';
  readonly content: string;
}

export interface GroqInvoiceRequest {
  readonly model: string;
  readonly messages: readonly GroqMessage[];
  readonly response_format: {
    readonly type: 'json_schema';
    readonly json_schema: {
      readonly name: string;
      readonly strict: true;
      readonly schema: JsonObjectSchema;
    };
  };
}

export interface GroqChatCompletionResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}
