import { encode } from "@toon-format/toon";
import _ from "lodash";
import OpenAI from "openai";
import pMapSeries from "p-map-series";
import z from "zod";
import { zodResponseFormat } from "openai/helpers/zod";
import { getConfig } from "./get-config";
import { saleSchema, type Sale } from "./schemas";

const config = getConfig();

const openAiClient = new OpenAI({
  baseURL: config.aiBaseUrl,
  apiKey: config.aiApiKey,
});

const salesResponseSchema = z.object({
  sales: z.array(saleSchema),
});

export async function transformSales(sales: string[][]): Promise<Sale[]> {
  const chunks = _.chunk(sales, 5);

  return pMapSeries(chunks, async (chunk) =>
    openAiClient.chat.completions
      .create({
        model: config.aiModel,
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
