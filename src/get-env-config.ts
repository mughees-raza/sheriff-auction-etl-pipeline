import assert from "assert";

let envConfig;

function createEnvConfig() {
  const baseUrl = process.env.BASE_URL;
  assert(baseUrl, "BASE_URL environment variable is required");

  const perplexityApiKey = process.env.PERPLEXITY_API_KEY;
  assert(
    perplexityApiKey,
    "PERPLEXITY_API_KEY environment variable is required",
  );

  const perplexityApiBaseUrl = process.env.PERPLEXITY_API_BASE_URL;
  assert(
    perplexityApiBaseUrl,
    "PERPLEXITY_API_BASE_URL environment variable is required",
  );

  return {
    proxyUrl: process.env.PROXY_URL || undefined,
    headless: process.env.HEADLESS !== "false",
    perplexityApiKey,
    perplexityApiBaseUrl,
    baseUrl,
  };
}

export function getEnvConfig() {
  return (envConfig ??= createEnvConfig());
}
