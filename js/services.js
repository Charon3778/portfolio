(() => {
  const modal = document.querySelector("dialog");
  const host = modal.querySelector(".demo-host");
  const root = host.attachShadow({ mode: "open" });
  const find = (selector) => root.querySelector(selector);
  function configure(name) {
    const form = find("form");
    const show = (id) => {
      if (name === "cabinetry") {
        root
          .querySelectorAll("main > div")
          .forEach((panel) => (panel.hidden = panel.id !== id));
        host.scrollTop = 0;
      }
      const target = root.getElementById(id);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      if (name !== "cabinetry") target.scrollIntoView({ block: "start" });
    };
    root.querySelectorAll('a[href^="#"]').forEach(
      (link) =>
        (link.onclick = (e) => {
          e.preventDefault();
          show(link.hash.slice(1));
        }),
    );
    if (!form) return;
    const output = find("output");
    form.oninput = () => (output.textContent = "");
    let wood = "Oak";
    root.querySelectorAll(".swatches button").forEach(
      (button) =>
        (button.onclick = () => {
          find(".site").style.setProperty("--wood", button.dataset.tone);
          root
            .querySelectorAll(".swatches button")
            .forEach((b) =>
              b.setAttribute("aria-pressed", String(b === button)),
            );
          wood = button.textContent;
          find("#finish").textContent = "Selected finish · " + wood;
          output.textContent = "";
        }),
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      const choice = find("select");
      if (name === "run") {
        output.textContent =
          "Demo only • " +
          find("input").value +
          ", your " +
          choice.value +
          " start time is " +
          (choice.selectedIndex ? "8" : "9") +
          " AM. No entry was submitted.";
      } else {
        output.textContent =
          "Demo only • " +
          choice.value +
          " / " +
          wood +
          " • " +
          find("textarea").value +
          " — No request was sent.";
      }
    };
  }
  modal.querySelector("button").onclick = () => modal.close();
  modal.onclose = () => root.replaceChildren();
  document.querySelectorAll(".launch").forEach(
    (button) =>
      (button.onclick = () => {
        const name = button.dataset.site;
        const template = document.getElementById("example-" + name);
        modal.querySelector("#demo-title").textContent = template.dataset.title;
        root.replaceChildren(document.importNode(template.content, true));
        configure(name);
        modal.showModal();
        host.scrollTop = 0;
      }),
  );
})();
