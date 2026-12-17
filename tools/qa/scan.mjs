import { launch } from "./run.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { baseURL as url } from "./run.mjs";
import { readdirSync } from "node:fs";
const files = [
  "index.html",
  ...["pages", "demos"].flatMap((root) =>
    readdirSync("../../" + root, { recursive: true })
      .filter((p) => p.endsWith(".html"))
      .map((p) => root + "/" + p.replaceAll("\\", "/")),
  ),
];
const browser = await launch(),
  results = [];
for (const w of [390, 1440]) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: 850 },
    reducedMotion: "reduce",
  });
  let queue = files.slice();
  async function worker() {
    const page = await ctx.newPage();
    page.setDefaultTimeout(4000);
    let errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 145));
    });
    while (queue.length) {
      const file = queue.shift();
      errors = [];
      try {
        await page.goto(url + file);
        await page.evaluate(() => document.fonts.ready);
        const row = await page.evaluate(() => ({
          wide: document.documentElement.scrollWidth,
          animations: document.getAnimations().length,
          h1: document.querySelectorAll("h1").length,
        }));
        if (!file.startsWith("demos/")) {
          await page.keyboard.press("Tab");
          row.skip = await page.evaluate(() =>
            document.activeElement.classList.contains("skip-link"),
          );
          if (w === 390) {
            for (let i = 0; i < 2; i++) await page.keyboard.press("Tab");
            row.menu = await page.evaluate(() =>
              document.activeElement.classList.contains("menu-toggle"),
            );
            if (row.menu) {
              await page.keyboard.press("Enter");
              await page.keyboard.press("Tab");
              row.nav = await page.evaluate(
                () => !!document.activeElement.closest("nav"),
              );
              await page.keyboard.press("Escape");
              row.esc = await page.evaluate(
                () =>
                  document.activeElement.classList.contains("menu-toggle") &&
                  !document.querySelector("nav.open"),
              );
            }
          }
        }
        row.errors = errors.slice();
        await page.evaluate(() => document.activeElement.blur());
        await page.evaluate(
          readFileSync("node_modules/axe-core/axe.min.js", "utf8"),
        );
        const report = await page.evaluate(async () => {
          let a = await axe.run(document, {
            runOnly: {
              type: "tag",
              values: [
                "wcag2a",
                "wcag2aa",
                "wcag21a",
                "wcag21aa",
                "wcag22aa",
                "best-practice",
              ],
            },
          });
          return {
            v: a.violations.map((i) => [
              i.id,
              i.nodes.map((n) => [n.target, n.failureSummary]),
            ]),
            u: a.incomplete.map((i) => [i.id, i.nodes.map((n) => n.target)]),
          };
        });
        results.push({ file, w, ...row, ...report });
      } catch (e) {
        results.push({ file, w, failed: e.message.slice(0, 150) });
      }
    }
    await page.close();
  }
  await Promise.all([worker(), worker(), worker()]);
  await ctx.close();
}
writeFileSync("results.json", JSON.stringify(results, null, 2));
await browser.close();

const issues = results.filter(
  (r) =>
    r.failed ||
    r.v.length ||
    r.errors.length ||
    r.animations ||
    r.h1 !== 1 ||
    r.wide > r.w ||
    [r.menu, r.esc, r.nav, r.skip].includes(false),
);
console.log({
  runs: results.length,
  issues: issues.length,
  manualReview: results.filter((r) => r.u?.length).length,
});
if (issues.length) {
  console.log(issues.map((i) => [i.file, i.w]));
  process.exitCode = 1;
}
