// Edit this list to add or remove skills displayed on the homepage.
const lines = [
  ["cmd", "josh@portfolio:~$ initialize"],
  ["dim", "Loading technical profile..."],
  ["ok", "Joshua Shollenberger"],
  ["ok", "Computer Science Student"],
  ["cmd", "josh@portfolio:~$ list_skills"],
  ["ok", "IT support & troubleshooting"],
  ["ok", "Hardware / software maintenance"],
  ["ok", "Networking & Linux environments"],
  ["ok", "HTML / CSS — Web development"],
  ["ok", "C# / Unity — Game development"],
  ["ok", "Blender — 3D modeling"],
  ["ok", "Swift / Xcode — Exploring"],
  ["ok", "Debugging & problem-solving"],
  ["cmd", "josh@portfolio:~$ projects"],
  ["ok", "Beyond the Hearth — 100% grade"],
  ["ok", "Torque Theory — Web design"],
  ["ok", "PrivateBrowser — Experimental"],
  ["cmd", "josh@portfolio:~$ status"],
  ["ok", "Always learning. Always building."]
];
const feed = document.querySelector(".feed");
const pause = document.querySelector("#terminal-pause");
const terminal = document.querySelector(".terminal");
if (feed && pause && terminal) {
  let index = 0, chars = 0, hold = 0, current = null;
  const cursor = document.createElement("span");
  cursor.className = "cursor";
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function updatePause() {
    pause.textContent = paused ? "Play" : "Pause";
    pause.setAttribute("aria-label", paused ? "Play terminal animation" : "Pause terminal animation");
    terminal.classList.toggle("paused", paused);
  }
  function tick() {
    if (paused || document.hidden) return;
    if (hold > 0) { hold--; return; }
    if (index >= lines.length) {
      index = 0; chars = 0; current = null;
      feed.replaceChildren(cursor);
    }
    const [kind, line] = lines[index];
    if (!current) {
      current = document.createElement("div");
      current.className = "feed-line " + kind;
      feed.insertBefore(current, cursor);
    }
    chars += 2;
    current.replaceChildren();
    if (kind === "ok") {
      const tag = document.createElement("span");
      tag.className = "ok";
      tag.textContent = "[OK] ";
      current.append(tag);
    }
    current.append(document.createTextNode(line.slice(0,chars)));
    while (feed.scrollHeight > feed.clientHeight && feed.children.length > 2) {
      feed.firstElementChild.remove();
    }
    if (chars >= line.length) {
      index++; chars = 0; current = null;
      hold = index === lines.length ? 45 : 6;
    }
  }
  pause.addEventListener("click", () => { paused = !paused; updatePause(); });
  updatePause();
  if (!paused) feed.replaceChildren(cursor);
  else { feed.replaceChildren(); for (const [kind,line] of lines.slice(4,12)) { const div = document.createElement("div"); div.className = "feed-line " + kind; div.textContent = (kind==="ok"?"[OK] ":"")+line; feed.append(div); } }
  pause.addEventListener("click", () => { if (!feed.contains(cursor)) feed.replaceChildren(cursor); });
  setInterval(tick, 65);
}
