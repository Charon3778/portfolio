// Stable timeline: details stay in normal flow; only visibility changes.
(() => {
  const layout = document.querySelector(".career-dock-layout");
  if (!layout) return;
  const links = [...layout.querySelectorAll(".dock-year")];
  const panels = [...layout.querySelectorAll(".career-spotlight-panel")];
  const items = links.map(link => link.closest(".dock-item"));
  const details = panels.map(panel => panel.querySelector(".career-skill-detail"));
  if (!links.length || links.length !== panels.length || details.some(detail => !detail)) return;
  layout.classList.add("dock-enhanced");
  let selected = -1;
  function select(index) {
    if (index === selected || index < 0 || index >= panels.length) return;
    selected = index;
    links.forEach((link, i) => {
      const active = i === index;
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
      items[i].classList.toggle("is-active", active);
      items[i].classList.toggle("is-neighbor", Math.abs(i - index) === 1);
      details[i].setAttribute("aria-hidden", String(!active));
      link.setAttribute("aria-expanded", String(active));
    });
  }
  links.forEach((link, i) => {
    // The whole stationary milestone row is the hover target; spacer gaps are not.
    const activateHover = event => {
      if (!matchMedia("(max-width: 640px), (hover: none) and (pointer: coarse)").matches && (event.pointerType === "mouse" || event.pointerType === "pen")) select(i);
    };
    items[i].addEventListener("pointerenter", activateHover);
    items[i].addEventListener("pointermove", activateHover);
    link.addEventListener("focus", () => select(i));
    link.addEventListener("click", event => {
      event.preventDefault();
      select(i);
    });
    link.addEventListener("keydown", event => {
      const delta = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (!delta) return;
      event.preventDefault();
      links[(i + delta + links.length) % links.length].focus();
    });
  });
  const initial = panels.findIndex(panel => "#" + panel.id === location.hash);
  select(initial < 0 ? 0 : initial);

  // Touch devices follow the milestone crossing the viewport's reading line.
  // Selection changes only opacity and color; row geometry stays fixed.
  const mobile = matchMedia("(max-width: 640px), (hover: none) and (pointer: coarse)");
  let scrollFrame = 0;
  function followScroll() {
    scrollFrame = 0;
    if (!mobile.matches) return;
    const line = window.innerHeight * 0.42;
    let best = -1, distance = Infinity;
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      const d = Math.max(rect.top - line, line - rect.bottom, 0);
      if (d < distance) { best = index; distance = d; }
    });
    if (best >= 0) select(best);
  }
  function scheduleScrollHighlight() {
    if (mobile.matches && !scrollFrame) scrollFrame = requestAnimationFrame(followScroll);
  }
  window.addEventListener("scroll", scheduleScrollHighlight, { passive: true });
  window.addEventListener("resize", scheduleScrollHighlight, { passive: true });
  mobile.addEventListener("change", scheduleScrollHighlight);
  scheduleScrollHighlight();
})();
