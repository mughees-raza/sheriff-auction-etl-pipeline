import { encode } from "@toon-format/toon";
import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import { getConfig } from "./get-config";
import { saleSchema, type Sale } from "./schemas";

const config = getConfig();

const openAiClient = new OpenAI({
  baseURL: config.aiBaseUrl,
  apiKey: config.aiApiKey,
});

export async function convertRawSaleToJson(
  sales: string[],
): Promise<Sale | undefined> {
  console.log("AI");
  try {
    const completion = await openAiClient.chat.completions.create({
      model: config.aiModel,
      messages: [{ role: "user", content: encode(sales) }],
      response_format: zodResponseFormat(saleSchema, "sale"),
    });

    const content = completion.choices[0]?.message.content;
    if (!content) return undefined;

    const parsed = JSON.parse(content);

    return saleSchema.parse(parsed);
  } catch (error) {
    console.error("AI Conversion failed:", error);
    return undefined;
  }
}
