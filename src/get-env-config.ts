import assert from "assert";

let envConfig;

function createEnvConfig() {
  const baseUrl = process.env.BASE_URL;
  assert(baseUrl, "BASE_URL environment variable is required");

  return {
    headless: process.env.HEADLESS !== "false",
    baseUrl,
  };
}

export function getEnvConfig() {
  return (envConfig ??= createEnvConfig());
}
