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
