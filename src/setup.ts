import { chromium, type Browser } from "patchright";
import { getEnvConfig } from "./get-env-config";
import UserAgent from "user-agents";

export async function createBrowser() {
  const envConfig = getEnvConfig();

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
