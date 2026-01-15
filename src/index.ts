import pMapSeries from "p-map-series";
import { createBrowser, createPage } from "./setup";
import { extractStateSaleDetails, getStateLocators } from "./extraction";
import { transformSaleDetails } from "./ai";

async function run() {
  const browser = await createBrowser();
  const page = await createPage(browser);
  const stateLocators = await getStateLocators(page);
  const rawSaleDetails = await pMapSeries(
    [stateLocators[0]!],
    async (stateLink) => extractStateSaleDetails(page, stateLink),
  );
  const saleDetails = await pMapSeries(
    rawSaleDetails,
    async ({ saleDetails, stateName }) => ({
      saleDetails: await transformSaleDetails(saleDetails),
      stateName,
    }),
  );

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
