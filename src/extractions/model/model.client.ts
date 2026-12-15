import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildModelRequest } from './model-request.builder.js';
import type {
  ExtractionProfile,
  ModelChatCompletionResponse,
} from './model.types.js';

const MODEL_TIMEOUT_MS = 10_000;

@Injectable()
export class ModelClient {
  constructor(private readonly config: ConfigService) {}

  async callModel<Result>(
    documentText: string,
    profile: ExtractionProfile<Result>,
  ): Promise<Result> {
    const apiKey = this.config.getOrThrow<string>('MODEL_API_KEY');
    const endpoint = this.config.getOrThrow<string>('MODEL_ENDPOINT');
    const model = this.config.getOrThrow<string>('MODEL_ID');
    const request = buildModelRequest(documentText, model, profile);
    const signal = AbortSignal.timeout(MODEL_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify(request),
        signal,
      });

      if (!response.ok) {
        throw new Error(
          `Model API request failed with status ${response.status}.`,
        );
      }

      const data =
        (await response.json()) as Partial<ModelChatCompletionResponse> | null;

      const content = data?.choices?.[0]?.message?.content;

      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('Model returned a response without message content.');
      }

      const parsedContent: unknown = JSON.parse(content);
      return profile.parse(parsedContent);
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
