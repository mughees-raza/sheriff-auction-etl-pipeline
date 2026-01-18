import { type Page, type Locator } from "patchright";
import pMapSeries from "p-map-series";

import { getConfig } from "./get-config";
import { Selector } from "./selector";
import pLimit from "p-limit";

async function getCounties(page: Page): Promise<Locator[]> {
  const { baseUrl } = getConfig();

  await page.goto(baseUrl);

  const counties = page.locator(Selector.CountyList);
  await counties.first().waitFor({ state: "visible" });

  return counties.all();
}

async function extractCountySales(page: Page, county: Locator) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(2e3);

  const saleLinks = page.locator("a", { hasText: "View Details" });

  return pMapSeries(await saleLinks.all(), async (link) =>
    extractSaleDetails(page, link),
  );
}

async function extractSaleDetails(
  page: Page,
  link: Locator,
): Promise<string[]> {
  await link.click({ force: true });

  const details = page.locator(Selector.DetailItems);
  await details.first().waitFor({ state: "visible" });

  const texts = await details.allInnerTexts();

  await page.getByRole("button", { name: "Back" }).click();

  return texts;
}

export async function extractAllSales(page: Page) {
  const { baseUrl } = getConfig();
  const counties = await getCounties(page);
  const limit = pLimit(5);

  return Promise.all(
    counties.map((county) =>
      limit(async () => {
        const name = await county.innerText();
        const path = await county.getAttribute("href");

        if (!path) return { name, sales: [] };

        const newPage = await page
          .context()
          .browser()
          ?.newContext()
          .then((x) => x.newPage());
        if (!newPage) return { name, sales: [] };

        const url = new URL(path, baseUrl);

        try {
          await newPage.goto(url.toString());

          const sales = await extractCountySales(newPage, county);

          return {
            name,
            sales,
          };
        } catch (error) {
          console.error(
            `Error extracting sales for county ${name} at path ${url.toString()}: ${error}`,
          );

          return { name, sales: [] };
        } finally {
          await newPage.close();
        }
      }),
    ),
  );
}
