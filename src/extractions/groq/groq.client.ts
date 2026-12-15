import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildGroqInvoiceRequest } from './groq-request.builder.js';
import { parseInvoiceExtraction } from './invoice.schema.js';
import type {
  GroqChatCompletionResponse,
  InvoiceExtraction,
} from './groq.types.js';

const GROQ_TIMEOUT_MS = 10_000;

@Injectable()
export class GroqClient {
  constructor(private readonly config: ConfigService) {}

  async callModel(documentText: string): Promise<InvoiceExtraction> {
    const apiKey = this.config.getOrThrow<string>('GROQ_API_KEY');
    const request = buildGroqInvoiceRequest(documentText);
    const signal = AbortSignal.timeout(GROQ_TIMEOUT_MS);

    try {
      const response = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          method: 'POST',
          body: JSON.stringify(request),
          signal,
        },
      );

      if (!response.ok) {
        throw new Error(
          `Groq API request failed with status ${response.status}.`,
        );
      }

      const data =
        (await response.json()) as Partial<GroqChatCompletionResponse> | null;

      const content = data?.choices?.[0]?.message?.content;

      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('Groq returned a response without message content.');
      }

      const parsedContent: unknown = JSON.parse(content);
      return parseInvoiceExtraction(parsedContent);
    } catch (cause) {
      if (signal.aborted) {
        throw new GatewayTimeoutException('The AI provider timed out.', {
          cause,
        });
      }

      throw new BadGatewayException('The AI provider request failed.', {
        cause,
      });
    }
  }
}
