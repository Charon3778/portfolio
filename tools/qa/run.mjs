import { chromium } from "playwright-core";
export async function launch() {
  return chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || undefined,
  });
}
export const baseURL =
  new URL(process.env.QA_URL || "http://127.0.0.1:8112/").origin + "/";
