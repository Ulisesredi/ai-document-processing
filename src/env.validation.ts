function requiredString(config: Record<string, unknown>, key: string): string {
  const value = config[key];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${key} is required.`);
  }
  return value.trim();
}

export function validateEnvironment(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const apiKey = requiredString(config, 'MODEL_API_KEY');
  const endpoint = requiredString(config, 'MODEL_ENDPOINT');
  const modelId = requiredString(config, 'MODEL_ID');

  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    throw new Error('MODEL_ENDPOINT must be a valid URL.');
  }

  if (config.NODE_ENV === 'production' && url.protocol !== 'https:') {
    throw new Error('MODEL_ENDPOINT must use HTTPS in production.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('MODEL_ENDPOINT must use HTTP or HTTPS.');
  }

  return {
    ...config,
    MODEL_API_KEY: apiKey,
    MODEL_ENDPOINT: endpoint,
    MODEL_ID: modelId,
  };
}
