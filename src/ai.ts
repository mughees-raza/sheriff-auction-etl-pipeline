import Instructor from "@instructor-ai/instructor";
import { encode } from "@toon-format/toon";
import _ from "lodash";
import OpenAI from "openai";
import pMapSeries from "p-map-series";
import z from "zod";

import { getEnvConfig } from "./get-env-config";

const saleDetailSchema = z.object({
  sheriff: z.string(),
  courtCase: z.string(),
  salesDate: z.iso.date(),
  plaintiff: z.string(),
  defendant: z.string(),
  address: z.string(),
  parcel: z.string(),
  startingBid: z.number().optional(),
  attorney: z.string().optional(),
  appraised: z.number().optional(),
});

export type SaleDetail = z.infer<typeof saleDetailSchema>;

const envConfig = getEnvConfig();

const openAiClient = new OpenAI({
  baseURL: envConfig.perplexityApiBaseUrl,
  apiKey: envConfig.perplexityApiKey,
});

const instructorClient = Instructor({
  client: openAiClient,
  mode: "TOOLS",
});

export async function transformSaleDetails(
  saleDetails: string[][],
): Promise<SaleDetail[][]> {
  const chunks = _.chunk(saleDetails, 5);

  return pMapSeries(chunks, async (chunk) => {
    return instructorClient.chat.completions.create({
      model: "sonar-pro",
      messages: [
        {
          role: "user",
          content: encode(chunk),
        },
      ],
      response_model: {
        schema: saleDetailSchema.array(),
        name: "SaleDetailArray",
      },
    });
  });
}
