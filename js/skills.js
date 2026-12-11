// The branch disclosures are native HTML details elements.
const skillCards = [...document.querySelectorAll(".skill-card")];
const knowledgeMap = document.querySelector(".knowledge-map");
const lanes = [...document.querySelectorAll(".knowledge-lane")];
if (knowledgeMap) {
  const power = document.getElementById("knowledge-power");
  const action = document.getElementById("core-power-action");
  const syncCircuit = () => {
    lanes.forEach(lane => {
      const trace = knowledgeMap.querySelector('[data-trace="' + lane.dataset.lane + '"]');
      if (trace) trace.classList.toggle("trace-powered", lane.open);
    });
    const allPowered = lanes.length > 0 && lanes.every(lane => lane.open);
    if (power && action) {
      power.setAttribute("aria-pressed", String(allPowered));
      action.textContent = allPowered ? "Collapse All Pathways" : "Power All Pathways";
      knowledgeMap.classList.toggle("core-energized", allPowered);
    }
  };
  if (power && lanes.length) {
    power.disabled = false;
    power.addEventListener("click", () => {
      const next = !lanes.every(lane => lane.open);
      lanes.forEach(lane => { lane.open = next; });
      syncCircuit();
    });
  }
  lanes.forEach(lane => lane.addEventListener("toggle", syncCircuit));
  syncCircuit();

  // Pause the decorative current off-screen, in background tabs, or by request.
  const chip = knowledgeMap.querySelector(".core-chip");
  const currentToggle = document.getElementById("core-current-toggle");
  if (chip && currentToggle) {
    let visible = true, manuallyPaused = false;
    const updateCurrent = () => {
      chip.classList.toggle("core-current-paused", !visible || document.hidden || manuallyPaused);
      currentToggle.textContent = manuallyPaused ? "Resume Current" : "Pause Current";
    };
    currentToggle.hidden = false;
    currentToggle.addEventListener("click", () => { manuallyPaused = !manuallyPaused; updateCurrent(); });
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        updateCurrent();
      }, { threshold: 0 });
      observer.observe(chip);
    }
    document.addEventListener("visibilitychange", updateCurrent);
    updateCurrent();
  }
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
      // The active module retains its charge, even after the details dialog closes.
      skillCards.forEach(other => {
        const active = other === card;
        other.classList.toggle("is-charged", active);
        if (active) other.querySelector("summary").setAttribute("aria-current", "true");
        else other.querySelector("summary").removeAttribute("aria-current");
      });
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

