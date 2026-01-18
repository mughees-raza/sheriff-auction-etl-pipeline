import { createBrowser, createPage } from "./setup";
import { extractAllSales } from "./extraction";
import { transformSales } from "./transformation";
import { closeRedisClient } from "./redis";
import { saveSalesBatch } from "./db/operations";

async function run() {
  const browser = await createBrowser();
  const page = await createPage(browser);
  const rawCountiesSales = await extractAllSales(page);

  await browser.close();

  const transformedSales = await transformSales(rawCountiesSales);

  await saveSalesBatch(transformedSales);
}

await run()
  .then(() => {
    console.log("Script completed successfully.");
  })
  .catch((error) => {
    console.error("Error occurred:", error);
    process.exit(1);
  })
  .finally(() => {
    closeRedisClient();
  });
