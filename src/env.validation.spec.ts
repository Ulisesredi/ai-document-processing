import { validateEnvironment } from './env.validation.js';

describe('validateEnvironment', () => {
  const valid = {
    MODEL_API_KEY: 'test-key',
    MODEL_ENDPOINT: 'https://model.example.test/chat/completions',
    MODEL_ID: 'test-model',
    NODE_ENV: 'production',
  };

  it('accepts a complete HTTPS configuration in production', () => {
    expect(validateEnvironment({ ...valid, PORT: '3001' })).toEqual({
      ...valid,
      PORT: '3001',
    });
  });

  it.each(['MODEL_API_KEY', 'MODEL_ENDPOINT', 'MODEL_ID'])(
    'requires a nonblank %s',
    (key) => {
      const missing = { ...valid } as Partial<typeof valid>;
      delete missing[key as keyof typeof valid];

      expect(() => validateEnvironment(missing)).toThrow(`${key} is required.`);
      expect(() => validateEnvironment({ ...valid, [key]: '  ' })).toThrow(
        `${key} is required.`,
      );
    },
  );

  it('rejects a malformed endpoint', () => {
    expect(() =>
      validateEnvironment({ ...valid, MODEL_ENDPOINT: '/chat/completions' }),
    ).toThrow('MODEL_ENDPOINT must be a valid URL.');
  });

  it('requires HTTPS in production', () => {
    expect(() =>
      validateEnvironment({
        ...valid,
        MODEL_ENDPOINT: 'http://model.example.test/chat/completions',
      }),
    ).toThrow('MODEL_ENDPOINT must use HTTPS in production.');
  });

  it('allows an HTTP endpoint in development', () => {
    const local = {
      ...valid,
      NODE_ENV: 'development',
      MODEL_ENDPOINT: 'http://localhost:8080/chat/completions',
    };

    expect(validateEnvironment(local)).toEqual(local);
  });

  it('rejects unsupported URL protocols in development', () => {
    expect(() =>
      validateEnvironment({
        ...valid,
        NODE_ENV: 'development',
        MODEL_ENDPOINT: 'ftp://model.example.test/chat/completions',
      }),
    ).toThrow('MODEL_ENDPOINT must use HTTP or HTTPS.');
  });
});
