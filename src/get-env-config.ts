import assert from "assert";

interface EnvConfig {
  proxyUrl?: string;
  headless: boolean;
  aiApiKey: string;
  aiBaseUrl: string;
  baseUrl: string;
}

let envConfig: EnvConfig | undefined;

function createEnvConfig(): EnvConfig {
  const baseUrl = process.env.BASE_URL;
  assert(baseUrl, "BASE_URL environment variable is required");

  const aiApiKey = process.env.AI_API_KEY;
  assert(aiApiKey, "AI_API_KEY environment variable is required");

  const aiBaseUrl = process.env.AI_BASE_URL;
  assert(aiBaseUrl, "AI_BASE_URL environment variable is required");

  return {
    proxyUrl: process.env.PROXY_URL || undefined,
    headless: process.env.HEADLESS !== "false",
    aiApiKey,
    aiBaseUrl,
    baseUrl,
  };
}

export function getEnvConfig(): EnvConfig {
  return (envConfig ??= createEnvConfig());
}
