import { baseURL } from "./run.mjs";
import { launch } from "./run.mjs";
import fs from "node:fs";
const browser = await launch(),
  data = [];
const pages = [
  "index.html",
  "pages/about.html",
  "pages/diagnostics.html",
  "pages/lab.html",
  "demos/torque-theory/index.html",
  "demos/torque-theory/html/contact.html",
];
for (let i = 0; i < 3; i++)
  for (const w of [390, 1440])
    for (const file of pages) {
      const page = await browser.newPage({
        viewport: { width: w, height: 850 },
      });
      await page.goto(baseURL + file);
      await page.waitForTimeout(450);
      const m = await page.evaluate(() => {
        const n = performance.getEntriesByType("navigation")[0],
          r = performance
            .getEntriesByType("resource")
            .filter(
              (e) => e.responseEnd && e.responseEnd <= n.loadEventEnd + 400,
            );
        return {
          paint: performance.getEntriesByName("first-contentful-paint")[0]
            ?.startTime,
          load: n.loadEventEnd,
          bytes: r.reduce((s, e) => s + e.encodedBodySize, n.encodedBodySize),
          requests: r.length + 1,
        };
      });
      data.push({ i, w, file, ...m });
      await page.close();
    }
fs.writeFileSync("perf.json", JSON.stringify(data, null, 2));
for (const file of pages)
  for (const w of [390, 1440]) {
    const set = data.filter((e) => e.file === file && e.w === w);
    console.log(
      file,
      w,
      ...["bytes", "requests", "paint", "load"].map((k) =>
        Math.round(set.map((e) => e[k]).sort((a, b) => a - b)[1]),
      ),
    );
  }
await browser.close();
