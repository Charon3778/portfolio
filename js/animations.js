// Progressive enhancement: content is visible even without JavaScript.
// Animate a panel once when it first enters the viewport; never hide it.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("reveal-on-entry");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08 });
  document.querySelectorAll(".card, .credential, .case-content section, .case-sidebar section")
    .forEach(panel => observer.observe(panel));
})();

// Keep pointer updates local to the decorative layer.
(() => {
  const enabled = matchMedia("screen and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const glow = document.createElement("div");
  glow.className = "schematic-glow";
  glow.setAttribute("aria-hidden", "true");
  let frame, x, y;
  function hide() {
    cancelAnimationFrame(frame);
    frame = null;
    glow.classList.remove("is-lit");
  }
  function move(event) {
    if (event.pointerType === "touch") return hide();
    x = event.clientX;
    y = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      glow.style.setProperty("--grid-x", x + "px");
      glow.style.setProperty("--grid-y", y + "px");
      glow.classList.add("is-lit");
    });
  }
  function sync() {
    hide();
    if (enabled.matches) {
      document.body.append(glow);
      window.addEventListener("pointermove", move, { passive: true });
    } else {
      window.removeEventListener("pointermove", move);
      glow.remove();
    }
  }
  document.documentElement.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  enabled.addEventListener("change", sync);
  sync();
})();
