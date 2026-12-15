import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildGroqInvoiceRequest } from './groq-request.builder.js';
import { parseInvoiceExtraction } from './invoice.schema.js';
import type {
  GroqChatCompletionResponse,
  InvoiceExtraction,
} from './groq.types.js';

@Injectable()
export class GroqClient {
  constructor(private readonly config: ConfigService) {}

  async callModel(documentText: string): Promise<InvoiceExtraction> {
    const apiKey = this.config.getOrThrow<string>('GROQ_API_KEY');

    const request = buildGroqInvoiceRequest(documentText);

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!response.ok) {
      throw new Error(
        `Groq API request failed with status ${response.status}.`,
      );
    }

    const data = (await response.json()) as Partial<GroqChatCompletionResponse>;
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Groq returned a response without message content.');
    }

    let parsedContent: unknown;

    try {
      parsedContent = JSON.parse(content);
    } catch {
      throw new Error('Groq returned malformed JSON.');
    }

    return parseInvoiceExtraction(parsedContent);
  }
}
