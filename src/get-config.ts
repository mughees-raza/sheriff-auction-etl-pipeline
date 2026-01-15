import assert from "assert";

interface Config {
  proxyUrl?: string;
  headless: boolean;
  aiApiKey: string;
  aiBaseUrl: string;
  baseUrl: string;
  aiModel: string;
}

let envConfig: Config | undefined;

function createConfig(): Config {
  const baseUrl = process.env.BASE_URL;
  assert(baseUrl, "BASE_URL environment variable is required");

  const aiApiKey = process.env.AI_API_KEY;
  assert(aiApiKey, "AI_API_KEY environment variable is required");

  const aiBaseUrl = process.env.AI_BASE_URL;
  assert(aiBaseUrl, "AI_BASE_URL environment variable is required");

  return {
    aiModel: process.env.AI_MODEL || "sonar",
    proxyUrl: process.env.PROXY_URL || undefined,
    headless: process.env.HEADLESS !== "false",
    aiApiKey,
    aiBaseUrl,
    baseUrl,
  };
}

export function getConfig(): Config {
  return (envConfig ??= createConfig());
}
