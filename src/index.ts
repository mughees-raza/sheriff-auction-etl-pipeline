import pMapSeries from "p-map-series";
import { createBrowser, createPage } from "./setup";
import { extractAllSales } from "./extraction";
import { transformSales } from "./ai";

async function run() {
  const browser = await createBrowser();
  const page = await createPage(browser);
  const stateSales = await extractAllSales(page, { limit: 1 });
  console.log("Extracted state sales:", stateSales);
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
