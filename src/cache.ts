import { createClient } from "redis";
import crypto from "crypto";
import type { Sale } from "./schemas";

export const redisClient = createClient();

redisClient.on("error", (error) => console.log("Redis Client Error:", error));

await redisClient.connect();

function makeKeyFromPayload(payload: string[]) {
  const normalized = [...payload].sort();
  const payloadString = JSON.stringify(normalized);
  const hash = crypto.createHash("sha256").update(payloadString).digest("hex");

  return `llm:extract:${hash}`;
}

export async function loadSalesWithCache(sales: string[][]): Promise<
  {
    value?: Sale;
    key: string;
  }[]
> {
  const keys = sales.map(makeKeyFromPayload);
  const values = await redisClient.mGet(keys);

  return values.map((value, index) => {
    try {
      return {
        value: value ? (JSON.parse(value) as Sale) : undefined,
        key: keys[index]!,
      };
    } catch {
      return {
        key: keys[index]!,
      };
    }
  });
}

export async function setSalesInCache(
  sales: { key: string; transformed: Sale }[],
) {
  if (!sales.length) return;

  const pipeline = redisClient.multi();

  sales.forEach(({ key, transformed }) => {
    pipeline.setEx(key, 30 * 24 * 60 * 60, JSON.stringify(transformed));
  });

  await pipeline.exec();
}
