import { type Page, type Locator } from "patchright";
import pMapSeries from "p-map-series";

import { getConfig } from "./get-config";
import { Selector } from "./selector";

async function getCounties(page: Page): Promise<Locator[]> {
  const { baseUrl } = getConfig();

  await page.goto(baseUrl);

  const counties = page.locator(Selector.CountyList);
  await counties.first().waitFor({ state: "visible" });

  return counties.all();
}

async function extractCountySales(page: Page, county: Locator) {
  await page.waitForLoadState("networkidle");

  const saleLinks = page.locator("a", { hasText: "View Details" });

  return pMapSeries(await saleLinks.all(), async (link) =>
    extractSaleDetails(page, link),
  );
}

async function extractSaleDetails(
  page: Page,
  link: Locator,
): Promise<string[]> {
  await link.click();

  const details = page.locator(Selector.DetailItems);
  await details.first().waitFor({ state: "visible" });

  const texts = await details.allInnerTexts();

  await page.getByRole("button", { name: "Back" }).click();

  return texts;
}

export async function extractAllSales(
  page: Page,
  { limit = Infinity }: { limit?: number } = {},
) {
  const counties = await getCounties(page);

  return pMapSeries(counties.slice(0, limit), async (county) => {
    const name = await county.innerText();
    const [newPage] = await Promise.all([
      page.context().waitForEvent("page"),
      county.click({
        modifiers: ["ControlOrMeta"],
      }),
    ]);

    try {
      await newPage.bringToFront();

      const sales = await extractCountySales(newPage, county);

      return {
        name,
        sales,
      };
    } finally {
      await newPage.close();
    }
  });
}
