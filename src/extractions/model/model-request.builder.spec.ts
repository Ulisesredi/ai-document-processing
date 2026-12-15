import { buildModelRequest } from './model-request.builder.js';
import type { JsonObjectSchema } from './model.types.js';

describe('buildModelRequest', () => {
  it('builds a strict request with the supplied model, prompt and schema', () => {
    const model = 'example-model';
    const prompt = 'Extract the certificate holder.';
    const documentText = 'Página 1\nHolder: Example\n\nPágina 2\nAttachments';
    const schema = {
      type: 'object',
      properties: { holder: { type: 'string' } },
      required: ['holder'],
      additionalProperties: false,
    } satisfies JsonObjectSchema;

    expect(buildModelRequest(documentText, model, { prompt, schema })).toEqual({
      model,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: documentText },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'document_extraction',
          strict: true,
          schema,
        },
      },
    });
  });
});
