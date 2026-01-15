import { chromium, type Browser, type Locator, type Page } from "patchright";
import { getEnvConfig } from "./get-env-config";
import UserAgent from "user-agents";
import { Selector } from "./selector";
import pMapSeries from "p-map-series";

async function createBrowser() {
  const envConfig = getEnvConfig();

  return chromium.launch({
    headless: envConfig.headless,
  });
}

async function createPage(browser: Browser) {
  const userAgent = new UserAgent();
  const context = await browser.newContext({
    userAgent: userAgent.toString(),
  });

  return context.newPage();
}

async function getStateLocators(page: Page) {
  const envConfig = getEnvConfig();

  await page.goto(envConfig.baseUrl);

  const stateLinkLocators = page.locator(Selector.StatesList);

  await stateLinkLocators.first().waitFor({ state: "visible" });

  return stateLinkLocators.all();
}

async function extractSaleDetails(searchFormLink: Locator, page: Page) {
  await searchFormLink.click();

  const saleDetailItemLocators = page.locator(Selector.SaleDetailItem);

  await saleDetailItemLocators.first().waitFor({ state: "visible" });

  const saleDetailItems = await saleDetailItemLocators.allInnerTexts();
  const backButton = page.getByText("Back");

  await backButton.click();

  return saleDetailItems;
}

async function extractStateSaleDetails(stateLink: Locator, page: Page) {
  const envConfig = getEnvConfig();

  await page.goto(envConfig.baseUrl);

  const stateName = await stateLink.innerText();

  await stateLink.click();

  const searchFormLinkLocators = page.locator(Selector.SearchFormLinks);

  await searchFormLinkLocators.first().waitFor({ state: "visible" });

  const searchFormLinks = await searchFormLinkLocators.all();

  const saleDetails = await pMapSeries(
    searchFormLinks,
    async (searchFormLink) => extractSaleDetails(searchFormLink, page),
  );

  return {
    stateName,
    saleDetails,
  };
}

async function run() {
  const browser = await createBrowser();
  const page = await createPage(browser);
  const stateLocators = await getStateLocators(page);
  const saleDetails = await pMapSeries(stateLocators, async (stateLink) =>
    extractStateSaleDetails(stateLink, page),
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
