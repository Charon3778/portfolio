document.documentElement.classList.add("js");
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });
}

if (nav) {
  const contact = nav.querySelector('a[data-page="contact"]');
  if (contact && !nav.querySelector('a[data-page="services"]')) {
    const services = document.createElement("a");
    services.href = new URL("services.html", contact.href).href;
    services.dataset.page = "services";
    services.textContent = "Services";
    contact.before(services);
  }

  const lab = nav.querySelector('a[data-page="lab"]');
  if (lab && !nav.querySelector('a[data-page="journal"]')) {
    const journal = document.createElement("a");
    journal.href = new URL("journal.html", lab.href).href;
    journal.dataset.page = "journal";
    journal.textContent = "Journal";
    if (/\/pages\/journal(?:\/|(?:-archive|-\d+)?(?:\.html)?$)/.test(location.pathname)) {
      lab.removeAttribute("aria-current");
      journal.setAttribute("aria-current", "page");
    }
    lab.after(journal);
  }
}

/* Shared card navigation. The original HTML remains usable without JavaScript. */
(() => {
  const main = document.querySelector("#main");
  if (!main) return;
  const make = name => {
    const element = document.createElement("div");
    element.className = name;
    return element;
  };
  const number = n => String(n).padStart(2, "0");
  function footer(card, index, total, links = []) {
    const bar = make("panel-foot");
    const count = document.createElement("span");
    count.textContent = number(index + 1) + " / " + number(total);
    bar.append(count);
    if (links.length) {
      const actions = make("panel-links");
      actions.append(...links);
      bar.append(actions);
    }
    const note = card.querySelector(":scope > .lab-safe");
    if (note) bar.append(note);
    card.append(bar);
  }

  // Keep the existing anchor, destination and analytics attributes, but restrict
  // the link target to the action in the footer.
  for (const link of main.querySelectorAll("a.journal-entry, a.lab-tile, .cycle-stages > a, .workbench-index > div > a")) {
    const tile = make(link.className + " link-panel");
    const label = link.querySelector(".journal-read, .lab-card-footer, .lab-tile-bottom, small");
    const title = link.querySelector("h2, h3, strong")?.textContent.trim();
    const copy = label?.lastElementChild?.textContent || label?.textContent ||
      (link.matches(".journal-entry") ? "Read entry →" : "View project →");
    if (link.matches(".journal-entry") && !label) {
      const heading = link.querySelector("strong");
      if (heading) heading.textContent = heading.textContent.replace(/\s*↗$/, "");
    }
    if (label?.firstElementChild) link.append(label.firstElementChild);
    label?.remove();
    link.querySelector(":scope > span[aria-hidden], .lab-card-number")?.remove();
    link.replaceWith(tile);
    tile.append(...link.childNodes);
    link.className = "panel-link";
    link.textContent = copy;
    if (title) link.setAttribute("aria-label", copy + " " + title);
    tile.append(link);
  }

  // Count peers in each collection independently, even when titles repeat.
  const collections = [
    ".credential", "article.card:not(.brand-story)", ".link-panel",
    ".case-content > section:not(.interactive-demo)", ".case-sidebar > section", ".journal-article > section",
    ".workbench-flow > div", ".diag-list > div", ".brand-values > div"
  ];
  for (const selector of collections) {
    const groups = new Map();
    for (const card of main.querySelectorAll(selector)) {
      if (!groups.has(card.parentElement)) groups.set(card.parentElement, []);
      groups.get(card.parentElement).push(card);
    }
    for (const cards of groups.values()) cards.forEach((card, i) => {
      const head = make("panel-title");
      const body = make("panel-content");
      const links = [...card.querySelectorAll(":scope > a, :scope > p > a:only-child")].filter(a =>
        a.parentElement === card || a.parentElement.textContent.trim() === a.textContent.trim());
      for (const a of links) {
        if (a.parentElement !== card) a.parentElement.remove();
        a.remove();
      }
      const title = card.querySelector(":scope > h2, :scope > h3, :scope > strong, .lab-card-copy h3, :scope > .demo-header");
      const label = card.querySelector(":scope > .eyebrow, :scope > .status-label, :scope > .lab-tile-top, :scope > span:first-child");
      if (label && title) head.append(label);
      // Featured links have no excerpt. Their title fills the transparent body.
      if (title && !card.closest(".highlights")) head.append(title);
      card.querySelector(".lab-card-copy")?.remove();
      body.append(...card.childNodes);
      card.classList.add("panel-card");
      if (head.childElementCount) card.append(head);
      if (body.textContent.trim() || body.childElementCount) card.append(body);
      footer(card, i, cards.length, links);
    });
  }

  // Keep the skill dialog content and history timeline structure intact.
  for (const parent of main.querySelectorAll(".lane-modules, .crypto-timeline")) {
    const items = parent.querySelectorAll(":scope > .skill-card, :scope > .crypto-era");
    items.forEach((item, i) => {
      const target = item.querySelector(".skill-details") || item;
      const links = [...target.querySelectorAll(":scope > a, :scope > div > a")];
      for (const link of links) {
        const separator = link.nextSibling;
        if (separator?.nodeType === 3 && separator.textContent.trim() === "·") separator.remove();
      }
      footer(target, i, items.length, links);
    });
  }

  // The journal generator emits a heading and grid as siblings. Group them
  // before counting page sections so regenerating entries keeps the layout.
  const featuredHeading = main.querySelector(":scope > h2.eyebrow");
  const highlights = featuredHeading?.nextElementSibling;
  if (highlights?.matches(".highlights")) {
    const section = document.createElement("section");
    section.className = "section journal-featured";
    section.setAttribute("aria-labelledby", "featured-entries");
    featuredHeading.setAttribute("id", "featured-entries");
    const header = make("section-heading");
    featuredHeading.replaceWith(section);
    const titles = document.createElement("div");
    const label = document.createElement("span");
    label.className = "eyebrow";
    label.textContent = "02 // Selected writing";
    featuredHeading.classList.remove("eyebrow");
    featuredHeading.textContent = "Featured Entries";
    titles.append(label, featuredHeading);
    header.append(titles);
    section.append(header, highlights);
  }

  // Number the larger sections as a page sequence. Preserve native disclosure
  // summaries, the skill tree, timeline controls and embedded lab interactions.
  const blocks = [...main.querySelectorAll([
    ":scope > .page-header", ":scope > .case-header", ":scope > .about-section-disclosure",
    ":scope > .career-dock-section", ":scope > .career-resume", ":scope > .portfolio-section:not(#featured-projects)",
    ".workbench-section", ":scope > .workbench-next", ":scope > .lab-panel",
    ":scope > .section", ":scope > .journal-diagnostics"
  ].join(", "))];
  blocks.forEach((block, i) => {
    block.classList.add("panel-section");
    const links = [...block.querySelectorAll([
      ":scope > a", ":scope > .actions > *", ":scope > .section-heading > a",
      ".career-current-copy > .actions > *", ".project-copy > a.button"
    ].join(", "))];
    footer(block, i, blocks.length, links);

    for (const a of block.querySelectorAll(".actions")) {
      if (!a.childElementCount && !a.textContent.trim()) a.remove();
    }
  });
})();


// Aggregate portfolio page loads. Never transmit the URL, referrer or a visitor ID.
(() => {
  if (!["www.joshuashollenberger.com", "joshuashollenberger.com"].includes(location.hostname)) return;
  const count = () => {
    try {
      if (location.hash === "#exclude-clicks" ||
          localStorage.getItem("portfolio.skipResumeEvents") === "1") return;
    } catch { return; }
    fetch("https://portfolio-backend-two-puce-79.vercel.app/events", {
      method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({event_name:"portfolio_page_view"}), keepalive: true
    }).catch(() => {});
  };
  if (document.prerendering) document.addEventListener("prerenderingchange", count, {once:true});
  else count();
})();
