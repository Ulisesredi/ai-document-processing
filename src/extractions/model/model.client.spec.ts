import { BadGatewayException, GatewayTimeoutException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModelClient } from './model.client.js';
import type { ExtractionProfile } from './model.types.js';

describe('ModelClient', () => {
  const endpoint = 'https://model.example.test/chat/completions';
  const fetchMock = vi.fn<typeof fetch>();
  const parsed = { holder: 'Example' };
  const parse = vi.fn<(value: unknown) => typeof parsed>();
  const profile = {
    prompt: 'Extract the holder.',
    schema: {
      type: 'object',
      properties: { holder: { type: 'string' } },
      required: ['holder'],
      additionalProperties: false,
    },
    parse,
  } satisfies ExtractionProfile<typeof parsed>;
  const client = new ModelClient(
    new ConfigService({
      MODEL_API_KEY: 'test-key',
      MODEL_ENDPOINT: endpoint,
      MODEL_ID: 'test-model',
    }),
  );

  beforeEach(() => {
    fetchMock.mockReset();
    parse.mockReset().mockReturnValue(parsed);
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function completion(content: string) {
    return Response.json({ choices: [{ message: { content } }] });
  }

  it('sends the configured request and returns the selected parser result', async () => {
    const raw = { holder: 'Raw holder' };
    fetchMock.mockResolvedValue(completion(JSON.stringify(raw)));

    await expect(client.callModel('Document text', profile)).resolves.toEqual(
      parsed,
    );

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      endpoint,
      expect.objectContaining({
        method: 'POST',
        headers: {
          Authorization: 'Bearer test-key',
          'Content-Type': 'application/json',
        },
        body: expect.any(String),
        signal: expect.any(AbortSignal),
      }),
    );
    const requestBody = fetchMock.mock.calls[0]?.[1]?.body as string;
    expect(JSON.parse(requestBody)).toMatchObject({
      model: 'test-model',
      messages: [
        { role: 'system', content: profile.prompt },
        { role: 'user', content: 'Document text' },
      ],
    });
    expect(parse).toHaveBeenCalledExactlyOnceWith(raw);
  });

  it('returns a gateway timeout when the fetch signal aborts', async () => {
    const controller = new AbortController();
    const timeout = vi
      .spyOn(AbortSignal, 'timeout')
      .mockReturnValue(controller.signal);

    fetchMock.mockImplementation(
      (_, options) =>
        new Promise<Response>((_, reject) => {
          options?.signal?.addEventListener(
            'abort',
            () => reject(controller.signal.reason),
            { once: true },
          );
        }),
    );

    const call = client.callModel('Document text', profile);
    const assertion = expect(call).rejects.toBeInstanceOf(
      GatewayTimeoutException,
    );
    controller.abort(new DOMException('Timed out', 'TimeoutError'));

    await assertion;
    expect(timeout).toHaveBeenCalledExactlyOnceWith(10_000);
    expect(parse).not.toHaveBeenCalled();
  });

  it('returns bad gateway when the provider responds with HTTP 429', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 429 }));

    await expect(
      client.callModel('Document text', profile),
    ).rejects.toBeInstanceOf(BadGatewayException);
    expect(parse).not.toHaveBeenCalled();
  });

  it('returns bad gateway when the message content contains invalid JSON', async () => {
    fetchMock.mockResolvedValue(completion('invalid JSON'));

    await expect(
      client.callModel('Document text', profile),
    ).rejects.toBeInstanceOf(BadGatewayException);
    expect(parse).not.toHaveBeenCalled();
  });

  it.each([
    ['missing choices', { choices: [] }],
    ['blank content', { choices: [{ message: { content: ' ' } }] }],
  ])('returns bad gateway for an empty response with %s', async (_, body) => {
    fetchMock.mockResolvedValue(Response.json(body));

    await expect(
      client.callModel('Document text', profile),
    ).rejects.toBeInstanceOf(BadGatewayException);
    expect(parse).not.toHaveBeenCalled();
  });
});
