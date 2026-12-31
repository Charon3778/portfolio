# Website Design Standards

This guide covers Joshua Shollenberger’s public portfolio. Start with an existing page that behaves like the one you’re building. Use [Experience](pages/experience.html) for a numbered narrative, [Services](pages/services.html) for demos and inquiries, and [Contact](pages/contact.html) for a compact card collection.

**The most important layout rule** is to put each numbered section directly inside `main#main`. The shared script finds sections by their structure. A panel can look correct and still be missing its footer.

## 1. Start a page

1. Copy the nearest page shell. Adjust relative paths for the new directory. Set a unique title, description, canonical URL and social preview metadata. Check any structured data for copied URLs.
2. Set `lang="en"` and choose a `data-theme` on the root HTML element. Keep the viewport meta tag, skip link to `#main`, shield home link, menu toggle and navigation landmarks.
3. Use one `<main id="main" class="container">` and one descriptive `h1`. Use `h2` for sections and `h3` for cards. Keep the visible number separate from the heading.
4. Keep the shared CSS order from the reference page. Load page-specific CSS after shared components and preserve branding overrides. Load [navigation.js](js/navigation.js) once with `defer`.
5. For a new navigation destination, update the relevant page shells and verify the final menu after JavaScript runs. Mark only the active destination with `aria-current="page"`. Check the sitemap for public pages.

## 2. Know where to edit

| File | Responsibility |
| --- | --- |
| [global.css](css/global.css) | Container, grid background, base text, focus, motion and page footer |
| [themes.css](css/themes.css) | Theme variables and navigation accents |
| [navigation.css](css/navigation.css) and [navigation.js](js/navigation.js) | Sticky header, mobile menu, automatic section and card footers, page views |
| [components.css](css/components.css) | Panel edges, type scale, buttons and numbered action bars |
| [branding.css](css/branding.css) | Shield and wordmark |
| [services.css](css/services.css) and [services.js](js/services.js) | Package layouts, quote disclosures and demo dialogs |
| [analytics-events.js](js/analytics-events.js) | Opt-out preference and delegated click tracking |

Keep page-specific behavior in its own files. Change shared rules when the same behavior should apply across pages. Check at least one other theme after a shared change.

## 3. Build a numbered section

This example assumes an introductory panel already occupies position 01. Place it directly under `#main`. Copy the matching page stylesheet or use the scoped example below for a new page.

```html
<section class="section panel-section overview" aria-labelledby="overview-title">
  <div class="section-heading">
    <div>
      <span class="eyebrow">02 // Overview</span>
      <h2 id="overview-title">What I built<span class="accent">.</span></h2>
    </div>
  </div>
  <div class="overview-body">
    <p>Explain what the visitor can do and why it matters.</p>
  </div>
  <div class="actions">
    <a href="projects.html">View projects →</a>
  </div>
</section>
```

```css
#main > .overview {
  padding: 0;
  margin-bottom: 24px;
  overflow: hidden;
}
.overview > .section-heading {
  margin: 0;
  padding: 22px var(--section-pad, 16px);
  background: var(--panel);
  border-bottom: 1px solid var(--accent-border);
}
.overview-body { padding: var(--section-pad, 16px); }
@media (max-width: 820px) {
  #main > .overview { margin-bottom: 16px; }
}
```

### Three numbering systems

| Location | Example | Rule |
| --- | --- | --- |
| Section header | `02 // Pricing` | Author the label in HTML. Update it when sections move. |
| Section footer | `02 / 04` | The script counts matching blocks in document order and appends one `.panel-foot`. |
| Card footer | `01 / 03` | Count siblings within the collection. Services uses explicit `.package-index` labels alongside price and inquiry links. |

- The standard selector is `:scope > .section` under `#main`. The class `.panel-section` supplies styling. By itself it does not trigger numbering. Check the `blocks` list in the shared script for special panels such as `.page-header`.
- The script moves direct links and children of a direct `.actions` group into the footer. Nest an action inside its content block when it must stay beside the copy. Keep a single copy of each link and its tracking attribute.
- Use `article.card` for standard automatically grouped cards. For custom package cards, preserve the demo button and the independent inquiry link. Keep a carousel’s live counter as its only counter.
- Keep the site footer outside `main`. Preserve the copyright, centered `[ SIG · NN ]` identifier and motto. The signal identifies the page independently of section order. Check existing IDs before assigning a new one.

## 4. Match the visual system

Use solid title and footer bands over the grid-backed content area. Align their inner edges with the body copy. Keep the North Star and ridgelines decorative and clear of text. Mark purely decorative SVGs with `aria-hidden="true"`.

| Element | Shared value or convention |
| --- | --- |
| Container | 1150px maximum, 24px side gutters, 16px at 600px and below |
| First panel | Top margin `clamp(24px, 4vw, 48px)` |
| Section spacing | 24px, reduced to 16px at 820px and below on Experience and Services |
| Panel | `--card-line` (2px), `--card-edge`, 8px corner radius |
| Insets | `--section-pad` from 16–32px and `--card-pad` from 16–24px |
| Section heading | `--section-type` from 1.45rem to 2rem |
| Card title, copy and label | `--card-type` 1.2rem, `--card-copy` 1.125rem, `--card-label` 0.9375rem |
| Text | `--sans` for reading, `--mono` for labels, counters and actions |

Use theme variables for backgrounds, borders, text and accents. Give every primary destination a distinct accent. Keep the current page recognizable by its underline as well as color.

| Destination | Theme | Accent |
| --- | --- | --- |
| Home | home | Mint green `#5DF6A1` |
| About | about | Blue `#78B8FF` |
| Experience | experience | Gold `#F5C66E` |
| Projects | projects | Lavender `#C59AFF` |
| Technical Lab | lab | Cyan `#45E1E5` |
| Journal | journal | Soft lime `#C2E879` |
| Résumé | resume | Silver `#DCE5ED` |
| Services | services | Warm coral `#FF936E` |
| Contact | contact | Pink `#FF91BF` |

### Readability on screen

- Use 1.125rem (18px at default settings) for body and card copy with 1.65 line spacing. Journal prose uses 1.7 and a maximum line length of 68ch.
- Use 1rem for navigation and primary actions, and 0.9375rem for counters. Let actions wrap or move to their own row before reducing type size. Aim for a 44px minimum height for standalone controls.
- Target 7:1 for ordinary reading text on solid surfaces. Test accent links, secondary copy and primary button labels separately. Inspect the grid and hover glow behind real text, including at 200% zoom.
- Keep visible focus rings, active underlines and reduced-motion behavior. Avoid using color as the only cue. Preserve the paper résumé in print and the demos’ own palettes.
- Use `data-theme="journal"` on the index, pagination, archive and every article. Copy an existing Journal article for new entries and run [the generator](scripts/build_journal.py) after changing the metadata. Check both generated lists and article pages.
- Services and Home share hero layout rules. Journal and Technical Lab share panel geometry. Keep those layout selectors paired even when changing colors.

### Adding a distinct page color

1. Give the page a dedicated `data-theme` value. Check for layout selectors tied to the previous theme before switching it.
2. Define its full palette in [themes.css](css/themes.css) and set the matching `--nav-accent` for its `data-page` link on every page.
3. Review buttons, focus outlines, counters, borders, grid glow and inline SVG fills. Preserve the original palettes inside independent demos.
4. Check text contrast on both the panel and the button background. Verify hover, active and keyboard states before updating the color list above.

## 5. Check responsive behavior

Resize continuously, including Safari split view. Inspect both sides of each relevant breakpoint.

| Width | What to check |
| --- | --- |
| 320–390px | Long email addresses wrap. Prices, counters and inquiry links stay legible. No horizontal page scrolling. |
| 720px and below | The site footer stacks and centers. |
| 619 / 620px | Services switches between stacked cards and horizontal image-and-copy rows. |
| 820 / 821px | Panel gaps and insets change together. |
| 1080 / 1081px | The menu toggle replaces desktop navigation on the narrower side. Check Escape and keyboard focus. |
| 900 / 901px | Services switches to three columns above 900px. Check the narrowest three-card row. At card widths up to 320px, Inquire moves to its own row. |
| 1150px and wider | Panels stay aligned as the content container reaches its cap. Images keep their aspect ratios. |

Use flexible tracks such as `minmax(0, 1fr)` and allow text to wrap. Keep controls reachable at 200% zoom. Check the transition while opening a disclosure or closing a demo, especially whether the next action moves unexpectedly.

## 6. Preserve Services and analytics behavior

- Show only the three package starting prices on Services. Single page starts at $250, personal portfolio at $300 and small business at $600. Keep other rates in the private pricing guide.
- Use native `details` and `summary` for quote categories. Give each category a distinct email subject and relevant questions. Verify the decoded recipient, line breaks and draft in Apple Mail. Discard test drafts.
- Keep the three demos separate from the inquiry links. Verify that each demo opens, closes with Escape and returns focus. Demo forms should remain local.
- Retain existing `data-event` values. For a new tracked action, coordinate the backend allowlist, dashboard totals, labels and CSV columns. Send only the approved event name. An email click indicates interest and cannot establish delivery.
- For visual checks, use a local copy or the browser exclusion on Services. Open `/pages/services.html#exclude-clicks` and check the confirmation. Use `#include-clicks` to restore tracking in that browser. A private window can have a different preference.
- For a deliberate live tracking test, record a baseline, perform one action, refresh the dashboard and compare the matching category. Normal test clicks on production can affect totals.

## 7. Before merging

- [ ] Compare the new page against Experience and its closest functional reference at the same width.
- [ ] Check one active navigation item, skip link, heading order, keyboard focus, contrast and reduced motion.
- [ ] Compare the first and last section counters with the number of sections. Check card counts independently.
- [ ] Look for stray text between panels, duplicate footers, clipped images and empty columns. Validate HTML and inspect the browser console.
- [ ] Test links, images, menu, disclosures and dialogs by keyboard and touch. Check print preview if the résumé is affected.
- [ ] Review the diff for private information and unintended changes. Record which browsers and widths were actually tested.
- [ ] After deployment, check the production page and verify affected events separately. Update this guide when the shared rules change.

### Quick check for the Services page

Run this read-only check in the browser console after the page loads. Expect four rows with one footer each, counters from `01 / 04` to `04 / 04`, and an empty array for stray text.

```js
const root = document.querySelector('main#main')
console.table([...root.querySelectorAll(':scope > section')].map(panel => ({
  label: panel.querySelector('.eyebrow')?.textContent.trim(),
  footers: panel.querySelectorAll(':scope > .panel-foot').length,
  count: panel.querySelector(':scope > .panel-foot > span')?.textContent
})))
console.log([...root.childNodes]
  .filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
  .map(node => node.textContent.trim()))
```
