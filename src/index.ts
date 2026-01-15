import { chromium } from "patchright";
import { getEnvConfig } from "./get-env-config";
import UserAgent from "user-agents";
import { Selector } from "./selector";
import pMapSeries from "p-map-series";
import { expect } from "patchright/test";

async function run() {
  const envConfig = getEnvConfig();
  const userAgent = new UserAgent();
  const browser = await chromium.launch({
    headless: envConfig.headless,
  });
  const context = await browser.newContext({
    userAgent: userAgent.toString(),
  });
  const page = await context.newPage();

  await page.goto(envConfig.baseUrl);

  const stateLinkLocators = page.locator(Selector.StatesList);

  expect(stateLinkLocators.first()).toBeVisible();

  const stateLinks = await stateLinkLocators.all();

  const saleDetails = await pMapSeries(stateLinks, async (stateLink) => {
    await page.goto(envConfig.baseUrl);
    await Promise.all([stateLink.click(), page.waitForNavigation()]);

    const stateName = await stateLink.innerText();
    const searchFormLinkLocators = page.locator(Selector.SearchFormLinks);
    const searchFormLinks = await searchFormLinkLocators.all();
    const saleDetailItems = await pMapSeries(
      searchFormLinks,
      async (searchFormLink) => {
        await searchFormLink.click();

        const backButton = page.getByText("Back");

        await backButton.click();

        const saleDetailItemLocators = page.locator(Selector.SaleDetailItem);

        expect(saleDetailItemLocators.first()).toBeVisible();

        const saleDetailItems = await saleDetailItemLocators.allInnerTexts();

        return saleDetailItems;
      },
    );

    return {
      saleDetails: saleDetailItems,
      stateName,
    };
  });

  console.log(JSON.stringify(saleDetails, null, 2));
}

run().catch((error) => {
  console.error("Error occurred:", error);
  process.exit(1);
});
