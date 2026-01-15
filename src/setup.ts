import { chromium, type Browser } from "patchright";
import { getConfig } from "./get-config";
import UserAgent from "user-agents";

export async function createBrowser() {
  const envConfig = getConfig();

  return chromium.launch({
    proxy: envConfig.proxyUrl ? { server: envConfig.proxyUrl } : undefined,
    headless: envConfig.headless,
  });
}

export async function createPage(browser: Browser) {
  const userAgent = new UserAgent();
  const context = await browser.newContext({
    userAgent: userAgent.toString(),
  });

  context.setDefaultNavigationTimeout(120e3);
  return context.newPage();
}
