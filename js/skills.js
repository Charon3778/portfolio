// Filters are optional: all skills remain visible without JavaScript.
const skillControls = document.querySelector(".skill-controls");
const skillCards = [...document.querySelectorAll(".skill-card")];
const skillResult = document.querySelector(".skill-result");
if (skillControls && skillResult && skillCards.length) {
  skillControls.hidden = false;
  skillResult.hidden = false;
  const filters = [...skillControls.querySelectorAll("button[data-filter]")];
  function applyFilter(filter) {
    let shown = 0;
    skillCards.forEach(card => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.hidden = !matches;
      if (matches) shown++;
    });
    filters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
    skillResult.textContent = "Showing " + shown + " of " + skillCards.length + " skill areas";
  }
  filters.forEach(button => button.addEventListener("click", () => applyFilter(button.dataset.filter)));
  applyFilter("all");
}
