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

// Enhance the native details cards with a modal dialog when supported.
const skillDialog = document.querySelector("#skill-dialog");
if (skillDialog && typeof skillDialog.showModal === "function") {
  let skillTrigger = null;
  const closeSkill = () => skillDialog.close();
  skillDialog.querySelector(".skill-close").addEventListener("click", closeSkill);
  skillDialog.querySelector(".skill-close-bottom").addEventListener("click", closeSkill);
  skillDialog.addEventListener("click", event => {
    if (event.target !== skillDialog) return;
    const rect = skillDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) closeSkill();
  });
  skillDialog.addEventListener("close", () => {
    skillTrigger?.focus();
    skillTrigger = null;
  });
  skillCards.forEach(card => {
    const summary = card.querySelector("summary");
    summary.setAttribute("aria-haspopup", "dialog");
    summary.addEventListener("click", event => {
      event.preventDefault();
      skillTrigger = summary;
      skillDialog.querySelector("#skill-dialog-code").textContent = card.querySelector(".skill-icon").textContent;
      skillDialog.querySelector("#skill-dialog-category").textContent = card.querySelector(".status-label").textContent;
      skillDialog.querySelector("#skill-dialog-title").textContent = card.querySelector(".skill-name").textContent;
      const content = skillDialog.querySelector("#skill-dialog-content");
      // Clone only pre-authored, trusted page content; no visitor input or HTML parsing.
      content.replaceChildren(...Array.from(card.querySelector(".skill-details").children, node => node.cloneNode(true)));
      skillDialog.showModal();
      skillDialog.querySelector(".skill-close").focus();
    });
  });
}
