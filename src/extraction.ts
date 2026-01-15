import { type Page, type Locator } from "patchright";
import { getEnvConfig } from "./get-env-config";
import { Selector } from "./selector";
import pMapSeries from "p-map-series";

export async function getStateLocators(page: Page) {
  const envConfig = getEnvConfig();

  await page.goto(envConfig.baseUrl);

  const stateLinkLocators = page.locator(Selector.StatesList);

  await stateLinkLocators.first().waitFor({ state: "visible" });

  return stateLinkLocators.all();
}

export async function extractStateSaleDetails(page: Page, stateLink: Locator) {
  const envConfig = getEnvConfig();

  await page.goto(envConfig.baseUrl);

  const stateName = await stateLink.innerText();

  await stateLink.click();

  const searchFormLinkLocators = page.locator(Selector.SearchFormLinks);

  await searchFormLinkLocators.first().waitFor({ state: "visible" });

  const searchFormLinks = await searchFormLinkLocators.all();

  const saleDetails = await pMapSeries(
    searchFormLinks,
    async (searchFormLink) => extractSaleDetails(page, searchFormLink),
  );

  return {
    stateName,
    saleDetails,
  };
}

async function extractSaleDetails(page: Page, searchFormLink: Locator) {
  await searchFormLink.click();

  const saleDetailItemLocators = page.locator(Selector.SaleDetailItem);

  await saleDetailItemLocators.first().waitFor({ state: "visible" });

  const saleDetailItems = await saleDetailItemLocators.allInnerTexts();
  const backButton = page.getByText("Back");

  await backButton.click();

  return saleDetailItems;
}
