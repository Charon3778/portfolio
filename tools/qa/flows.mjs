import { launch } from "./run.mjs";
import assert from "node:assert/strict";
import { baseURL as base } from "./run.mjs";
const browser = await launch();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(30000);
    const failures = [];
    page.on("pageerror", (e) => failures.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") failures.push(msg.text().slice(0, 220));
    });
    const go = async (file) => {
      const response = await page.goto(base + file);
      assert.equal(response.status(), 200);
    };
    async function tabTo(id) {
      for (let n = 0; n < 20; n++) {
        await page.keyboard.press("Tab");
        if (await page.evaluate((x) => document.activeElement.id === x, id)) {
          await page.waitForFunction(() => {
            const b = document.activeElement.getBoundingClientRect();
            return (
              b.top >=
                document.querySelector("header").getBoundingClientRect()
                  .bottom && b.bottom <= innerHeight
            );
          });
          const active = await page.evaluate(() => {
            const e = document.activeElement,
              b = e.getBoundingClientRect();
            return [
              getComputedStyle(e).outlineStyle,
              b.top,
              b.bottom,
              document.querySelector("header").getBoundingClientRect().bottom,
            ];
          });
          assert.ok(
            active[0] !== "none" &&
              active[1] >= active[3] &&
              active[2] <= innerLimit,
            JSON.stringify(active),
          );
          return;
        }
      }
      throw Error("Unreachable button " + id);
    }
    const innerLimit = 850;
    await go("pages/diagnostics.html");
    await tabTo("run-diagnostics");
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#browser-results dd").count(), 6);
    await tabTo("check-headers");
    await page.keyboard.press("Space");
    await page.waitForSelector("#header-results dd");
    console.log(width, await page.locator("#header-status").textContent());
    assert.equal(await page.locator("#header-results dd").count(), 6);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await page.keyboard.press("Shift+Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "run-diagnostics",
    );
    await page.keyboard.press("Space");
    assert.equal(await page.locator("#browser-results dd").count(), 6);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForSelector("#header-results dd");
    console.log(width, "Diagnostics keyboard and re-run OK");
    await go("pages/projects/torque-theory.html");
    await page.locator("iframe").scrollIntoViewIfNeeded();
    await page.locator(".demo-header a").focus();
    const entry = base + "demos/torque-theory/index.html";
    if (!page.frames().some((f) => f.url() === entry)) {
      await page.waitForEvent("framenavigated", {
        predicate: (f) => f.url() === entry,
      });
      assert.ok(page.frames().some((f) => f.url() === entry));
    }
    await page.frames().find(f => f.url() === entry).waitForLoadState("load");
    for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
    const follow = page.waitForEvent("framenavigated", {
      predicate: (f) =>
        f.url().endsWith("/demos/torque-theory/html/services.html"),
    });
    await page.keyboard.press("Enter");
    const child = await follow;
    await child.waitForLoadState("load");
    assert.equal(child.parentFrame(), page.mainFrame());
    await go("demos/torque-theory/index.html");
    assert.ok(
      await page
        .locator("#main-logo")
        .evaluate((e) => e.complete && e.naturalWidth > 0),
    );
    assert.equal(
      await page
        .locator(".hero")
        .evaluate((e) => getComputedStyle(e).animationName),
      "imageFade",
    );
    for (let i = 0; i < 7; i++) await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    assert.equal(
      await page
        .locator(".hero")
        .evaluate((e) => getComputedStyle(e).animationPlayState),
      "paused",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await page
        .locator(".hero")
        .evaluate((e) => getComputedStyle(e).animationName),
      "none",
    );
    console.log(width, "embedded demo, pause, reduced motion, Services OK");
    await go("pages/lab/binary-logic.html");
    for (const mode of ["full", "half"]) {
      await page.selectOption("#adder-mode", mode);
      const cols = mode === "full" ? 5 : 4;
      assert.equal(
        await page.locator("#adder-truth tr").count(),
        mode === "full" ? 8 : 4,
      );
      assert.equal(
        await page.locator("#adder-truth tr:first-child td").count(),
        cols,
      );
      assert.equal(
        await page.locator("table:has(#adder-truth) th:visible").count(),
        cols,
      );
    }
    await go("pages/lab/algorithms.html");
    await page.locator("#sort-step").press("Enter");
    assert.equal(await page.locator(".sort-bar.active").count(), 2);
    await go("index.html");
    await page.locator("#terminal-mode").press("Enter");
    await page.locator("#terminal-input").fill("december");
    await page.keyboard.press("Enter");
    await page
      .locator("#terminal-log .tree-star")
      .first()
      .waitFor({ state: "attached" });
    console.log(width, "both adders, sort and seasonal art OK", failures);
    assert.deepEqual(failures, []);
    await page.close();
  }
} finally {
  await browser.close();
}
