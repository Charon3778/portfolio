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
