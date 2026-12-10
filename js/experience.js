// The dock uses fixed, pre-authored HTML. Without JavaScript, all milestones remain readable.
(() => {
  const layout = document.querySelector(".career-dock-layout");
  if (!layout) return;
  const links = [...layout.querySelectorAll(".dock-year")];
  const panels = [...layout.querySelectorAll(".career-spotlight-panel")];
  if (!links.length || links.length !== panels.length) return;
  layout.classList.add("dock-enhanced");
  let selected = -1;
  function select(index) {
    if (index === selected || index < 0 || index >= panels.length) return;
    selected = index;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
      link.closest(".dock-item").classList.toggle("is-active", i === index);
      link.closest(".dock-item").classList.toggle("is-neighbor", Math.abs(i - index) === 1);
    });
    panels.forEach((panel, i) => {
      const detail = panel.querySelector(".career-skill-detail");
      detail.hidden = i !== index;
      detail.classList.toggle("spotlight-enter", i === index);
      links[i].setAttribute("aria-expanded", String(i === index));
    });
  }
  links.forEach((link, i) => {
    link.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" || event.pointerType === "pen") select(i);
    });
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
})();
