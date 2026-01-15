import { createBrowser, createPage } from "./setup";
import { extractAllSales } from "./extraction";
import { transformSales } from "./transformation";
import { closeRedisClient } from "./redis";

async function run() {
  const browser = await createBrowser();
  const page = await createPage(browser);
  const rawCountiesSales = await extractAllSales(page, { limit: 1 });
  const transformedSales = await transformSales(rawCountiesSales);

  await browser.close();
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
