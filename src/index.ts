import { createBrowser, createPage } from "./setup";
import { extractAllSales } from "./extraction";
import { transformSales } from "./transformation";

async function run() {
  const browser = await createBrowser();
  const page = await createPage(browser);
  const rawCountiesSales = await extractAllSales(page, { limit: 1 });
  const transformedSales = await transformSales(rawCountiesSales);
  console.log(JSON.stringify(transformedSales, null, 2));

  await browser.close();
}

run()
  .then(() => {
    console.log("Script completed successfully.");
  })
  .catch((error) => {
    console.error("Error occurred:", error);
    process.exit(1);
  });
