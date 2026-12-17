# Portfolio browser checks

Use Node 22 or 24. In one terminal at the repository root, run `python -m http.server 8112 --bind 127.0.0.1`. In a second terminal, run the following commands from the repository root.

```sh
cd tools/qa
npm ci
npx playwright-core install chromium
npm test
npm run measure
npm run headers
```

Browser tests default to the local server. The header check defaults to the production HTTPS origin because a plain Python server does not apply Vercel configuration. Set QA_URL to the origin of a trusted preview to test that deployment instead. Set CHROME_PATH to use a specific local Chromium executable.

## What each run tells you

- `npm test` checks the homepage and all HTML under pages and demos at 390 × 850 and 1440 × 850. Review the **u** field in results.json for questions axe leaves open. The script exits with an error on violations, overflow, missing headings, animation during the reduced-motion snapshot, failed keyboard paths or page errors.
- The interaction run uses Tab, Shift+Tab, Space, Enter and Escape. It checks both diagnostics buttons, repeated output, the sandboxed Services link, slideshow pausing, motion preferences, half and full adder dimensions, one sorting step and December art. Use a real screen reader for the announcement test below.
- `npm run measure` prints page, width, median encoded body bytes, request count, first contentful paint and load time in milliseconds. Each row uses three fresh Chromium contexts. perf.json contains the raw samples. Compare matching browser versions and network conditions. Cross-origin resources without timing permission can be missing from byte totals.
- `npm run headers` compares seven HTML responses with vercel.json and checks for a positive HTTPS HSTS lifetime. A mismatch needs inspection. A match only covers the tested responses.

## Review log · December 17, 2026

Local Chromium 158 with axe-core 4.14.1. The initial baseline was commit 0dee252. After changes, 74 page and viewport combinations produced no automatic violations. Eighteen combinations still generated review prompts, grouped below.

- **Contrast** on Home, Experience, Technical Lab, Binary Logic, Networking, Enigma, Projects and Beyond the Hearth. Compare rendered samples with text hidden in place to reveal backgrounds. Use the computed foreground or SVG fill against those pixels. For each width, the 96 sampled items included non-text ornaments and arrows. Two labels on the Algorithms illustration needed adjustment. The minimum sample there rose from 2.80 to 5.59 at desktop width and from 3.28 to 6.10 at phone width. This covers the sampled states only.
- **Data table** on Binary Logic. The half adder hides Carry In. Four visible columns pair with four data cells per row. The full adder has five of each. Inspect announcements with a screen reader.
- **Sandbox** on Torque Theory. The five demo pages were tested individually. The frame retained its sandbox while keyboard navigation reached Services. Test controls inside the frame without injecting scripts into it.

### Screen reader walkthrough still open

On Windows, start Narrator with Ctrl+Windows+Enter. On the diagnostics page use Tab to reach Run checks. Confirm the name, button role, focus visibility and spoken result after Enter. Repeat with Check headers and Space. Verify the result can be read again without duplicate output. In the lab, check heading navigation, both adder tables and a single sorting step. Record date, browser, reader version, expected behavior and actual words heard. Stop Narrator with the same shortcut.

## Response verification · December 17, 2026

Before commit 626f1ff, only Strict-Transport-Security was present among the six sampled headers. After deployment, all seven paths in headers.mjs returned HTTP 200 over HTTPS with the five response values in vercel.json and an HSTS max-age of 63072000. Each HTML body matched the tested build byte for byte. The checks use public GET requests. No user credentials or private network details are part of this record.
