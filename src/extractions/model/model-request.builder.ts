import type { ExtractionProfile, ModelRequest } from './model.types.js';

export function buildModelRequest(
  documentText: string,
  model: string,
  { prompt, schema }: Pick<ExtractionProfile<unknown>, 'prompt' | 'schema'>,
): ModelRequest {
  return {
    model,
    messages: [
      {
        role: 'system',
        content: prompt,
      },
      {
        role: 'user',
        content: documentText,
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'document_extraction',
        strict: true,
        schema,
      },
    },
  };
}
