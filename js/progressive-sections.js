// Reveal sections on descent and fold them away on ascent. Separate
// thresholds prevent repeated toggling near the reading line.
const pageSections = [...document.querySelectorAll("details.progressive-section, details.about-section-disclosure")];
if (pageSections.length) {
  const manuallyCollapsed = new WeakSet();
  let pending = false;
  let lastScrollY = window.scrollY;
  const revealAtReadingLine = () => {
    pending = false;
    const y = window.scrollY;
    const direction = Math.sign(y - lastScrollY);
    lastScrollY = y;
    if (!direction || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (direction > 0) {
      const line = window.innerHeight * .75;
      for (const section of pageSections) {
        if (section.open || manuallyCollapsed.has(section)) continue;
        const rect = section.firstElementChild.getBoundingClientRect();
        if (rect.top >= 80 && rect.top <= line) {
          section.open = true;
          break;
        }
      }
    } else {
      // Close only sections below the reading area, never content above it.
      // Preserve the introduction and any section containing keyboard focus.
      const line = window.innerHeight * .88;
      for (const section of pageSections.slice().reverse()) {
        if (y > 12 && section.firstElementChild.getBoundingClientRect().top < line) continue;
        manuallyCollapsed.delete(section);
        if (section.open && !section.querySelector(".progressive-body, .about-section-body")?.contains(document.activeElement)) {
          section.open = false;
        }
      }
    }
  };
  pageSections.forEach(section => {
    section.firstElementChild.addEventListener("click", () => {
      if (section.open) manuallyCollapsed.add(section);
      else manuallyCollapsed.delete(section);
    });
  });
  const openAnchor = hash => {
    const section = pageSections.find(item => "#" + item.id === hash);
    if (section) {
      manuallyCollapsed.delete(section);
      section.open = true;
    }
    return section;
  };
  const initial = openAnchor(location.hash);
  if (initial) requestAnimationFrame(() => {
    initial.scrollIntoView({block:"start", behavior:"instant"});
    lastScrollY = window.scrollY;
  });
  window.addEventListener("hashchange", () => {
    const target = openAnchor(location.hash);
    if (target) target.scrollIntoView({block:"start", behavior:"instant"});
    lastScrollY = window.scrollY;
  });
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (link) openAnchor(link.getAttribute("href"));
  });
  // A compact page can fit entirely inside a large viewport. Honor a downward
  // scroll attempt even when the browser has no remaining scroll distance.
  const revealAtBottom = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 2) return;
    const next = pageSections.find(section => !section.open && !manuallyCollapsed.has(section) &&
      section.firstElementChild.getBoundingClientRect().top >= 80 &&
      section.firstElementChild.getBoundingClientRect().top < window.innerHeight);
    if (next) next.open = true;
  };
  window.addEventListener("wheel", event => {
    if (event.deltaY > 0 && !event.ctrlKey) revealAtBottom();
  }, {passive:true});
  window.addEventListener("keydown", event => {
    if (!["PageDown","ArrowDown","End"," "].includes(event.key) || event.shiftKey ||
      event.target.closest("input,textarea,select,button,a,summary,[contenteditable]")) return;
    revealAtBottom();
  });
  window.addEventListener("scroll", () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(revealAtReadingLine);
    }
  }, {passive:true});
}
