import { encode } from "@toon-format/toon";
import _ from "lodash";
import OpenAI from "openai";
import pMapSeries from "p-map-series";
import z from "zod";
import { zodResponseFormat } from "openai/helpers/zod";
import { getEnvConfig } from "./get-env-config";
import { saleSchema, type Sale } from "./schemas";

const envConfig = getEnvConfig();

const openAiClient = new OpenAI({
  baseURL: envConfig.aiBaseUrl,
  apiKey: envConfig.aiApiKey,
});

const salesResponseSchema = z.object({
  sales: z.array(saleSchema),
});

export async function transformSales(sales: string[][]): Promise<Sale[]> {
  const chunks = _.chunk(sales, 5);

  return pMapSeries(chunks, async (chunk) =>
    openAiClient.chat.completions
      .create({
        model: "sonar",
        messages: [
          {
            role: "user",
            content: encode(chunk),
          },
        ],
        response_format: zodResponseFormat(salesResponseSchema, "sales"),
      })
      .then((completion) => {
        const content = completion.choices[0]?.message.content;
        if (!content) return [];

        try {
          const parsed = JSON.parse(content);
          const validData = salesResponseSchema.parse(parsed);

          return validData.sales;
        } catch (error) {
          console.error("Parse error:", error);

          return [];
        }
      }),
  ).then((results) => results.flat());
}
