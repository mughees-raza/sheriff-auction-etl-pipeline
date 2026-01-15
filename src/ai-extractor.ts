import { encode } from "@toon-format/toon";
import { zodResponseFormat } from "openai/helpers/zod";
import { getConfig } from "./get-config";
import { saleSchema, type Sale } from "./schemas";
import { getOpenAiClient } from "./open-ai-client";

export async function extractRawSalesUsingAi(
  sales: string[],
): Promise<Sale | undefined> {
  try {
    const config = getConfig();
    const openAiClient = getOpenAiClient();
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
