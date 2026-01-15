import { extractRawSalesUsingAi } from "./ai-extractor";
import { loadSalesWithCache, setSalesInCache } from "./cache";
import _ from "lodash";
import type { Sale } from "./schemas";
import pLimit from "p-limit";
import pMapSeries from "p-map-series";

export async function transformSales(
  data: {
    name: string;
    sales: string[][];
  }[],
): Promise<
  {
    name: string;
    sales: Sale[];
  }[]
> {
  const limit = pLimit(5);

  return pMapSeries(data, async ({ name, sales }) => {
    const caches = await loadSalesWithCache(sales);
    const results = await Promise.all(
      caches.map(({ value }, index) => {
        if (value) return value;

        return limit(() => extractRawSalesUsingAi(sales[index]!));
      }),
    );
    const itemsToCache = caches.reduce<{ key: string; transformed: Sale }[]>(
      (acc, { key, value }, index) => {
        if (!value && results[index])
          acc.push({ key, transformed: results[index] });
        return acc;
      },
      [],
    );

    await setSalesInCache(itemsToCache);

    const transformedSales = results.filter((x): x is Sale => x !== undefined);

    return {
      name,
      sales: transformedSales,
    };
  });
}
