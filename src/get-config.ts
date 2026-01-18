import assert from "assert";

export interface Config {
  readonly proxyUrl?: string;
  readonly headless: boolean;
  readonly aiApiKey: string;
  readonly aiBaseUrl: string;
  readonly baseUrl: string;
  readonly aiModel: string;
  readonly postgresUser: string;
  readonly postgresPassword: string;
  readonly postgresDb: string;
  readonly postgresHost: string;
  readonly postgresPort: number;
}

let envConfig: Config | undefined;

function createConfig(): Config {
  const getEnv = (key: string) => {
    const val = process.env[key];
    assert(val, `${key} environment variable is required`);
    return val;
  };

  return {
    aiModel: process.env.AI_MODEL || "sonar",
    proxyUrl: process.env.PROXY_URL,
    headless: process.env.HEADLESS !== "false",
    aiApiKey: getEnv("AI_API_KEY"),
    aiBaseUrl: getEnv("AI_BASE_URL"),
    baseUrl: getEnv("BASE_URL"),
    postgresUser: getEnv("POSTGRES_USER"),
    postgresPassword: getEnv("POSTGRES_PASSWORD"),
    postgresDb: getEnv("POSTGRES_DB"),
    postgresHost: process.env.POSTGRES_HOST || "localhost",
    postgresPort: parseInt(process.env.POSTGRES_PORT || "5432"),
  };
}

export function getConfig(): Config {
  return (envConfig ??= createConfig());
}
