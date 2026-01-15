import OpenAI from "openai";
import { getConfig } from "./get-config";

let openAiClient: OpenAI | undefined;

export function getOpenAiClient(): OpenAI {
  if (openAiClient) return openAiClient;
  const config = getConfig();

  return (openAiClient = new OpenAI({
    baseURL: config.aiBaseUrl,
    apiKey: config.aiApiKey,
  }));
}
