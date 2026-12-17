import { readFileSync } from "node:fs";
const config = JSON.parse(readFileSync("../../vercel.json", "utf8"));
const base = new URL(
  process.env.QA_URL || "https://www.joshuashollenberger.com/",
);
const files = [
  "/",
  "/pages/diagnostics.html",
  "/pages/journal.html",
  "/pages/lab.html",
  "/pages/projects/beyond-the-hearth.html",
  "/demos/torque-theory/index.html",
  "/pages/projects/torque-theory.html",
];
for (const file of files) {
  try {
    const response = await fetch(new URL(file, base), {
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    const problems = [];
    if (
      response.status !== 200 ||
      !response.headers.get("content-type")?.includes("text/html")
    )
      problems.push("unexpected response");
    for (const { key, value } of config.headers[0].headers) {
      if (response.headers.get(key) !== value) problems.push(key);
    }
    if (
      base.protocol === "https:" &&
      !/max-age=[1-9]\d*/i.test(
        response.headers.get("strict-transport-security") || "",
      )
    )
      problems.push("Strict-Transport-Security");
    await response.body?.cancel();
    console.log(file, response.status, problems.length ? problems : "matched");
    if (problems.length) process.exitCode = 1;
  } catch (e) {
    console.error(file, e.message);
    process.exitCode = 1;
  }
}
