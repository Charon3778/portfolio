// Edit this list to add or remove skills displayed on the homepage.
const lines = [
  ["cmd", "josh@portfolio:~$ initialize"],
  ["dim", "Configuring Skills Display…"],
  ["ok", "Joshua Shollenberger"],
  ["ok", "Computer Science Student"],
  ["cmd", "josh@portfolio:~$ list_skills"],
  ["ok", "IT Support & Troubleshooting"],
  ["ok", "Hardware / Software Maintenance"],
  ["ok", "Networking & Linux Environments"],
  ["ok", "HTML / CSS — Web Development"],
  ["ok", "C# / Unity — Game Development"],
  ["ok", "Blender — 3D Modeling"],
  ["ok", "Swift / Xcode — Currently Learning"],
  ["ok", "Debugging & Problem-Solving"],
  ["cmd", "josh@portfolio:~$ projects"],
  ["ok", "Beyond the Hearth — 100% Grade"],
  ["ok", "Torque Theory — Web Design"],
  ["ok", "PrivateBrowser — Experimental"],
  ["cmd", "josh@portfolio:~$ load_resume"],
  ["ok", "Professional Experience"],
  ["ok", "Education & Certifications"],
  ["ok", "Résumé Available for Download"],
  ["cmd", "josh@portfolio:~$ status"],
  ["ok", "Always Learning. Always Building."]
];
const feed = document.querySelector(".feed");
const pause = document.querySelector("#terminal-pause");
const terminal = document.querySelector(".terminal");
const modeButton = document.querySelector("#terminal-mode");
const terminalState = document.querySelector("#terminal-state");
const consolePanel = document.querySelector(".terminal-console");
const log = document.querySelector("#terminal-log");
const form = document.querySelector("#terminal-form");
const input = document.querySelector("#terminal-input");

// A fixed allowlist of simulated portfolio commands. Never executes system commands.
const portfolioCommands = Object.freeze({
  help: {text: "Available commands:\nwhoami, skills, projects, resume, experience, education, certifications, contact, github, linkedin, lab, clear, feed\n\nUse ↑ / ↓ to recall commands, or choose a shortcut."},
  whoami: {text: "Joshua Shollenberger\nComputer Science Student | IT Support & Operations", links:[["About me", "pages/about.html"]]},
  skills: {text: "Professional: IT support, Linux, networking, documentation.\nProjects: HTML/CSS, Unity/C#, Blender.\nLearning: cybersecurity, Swift, AI.", links:[["Explore skills directory","pages/about.html#skills"]]},
  projects: {text: "01 Beyond the Hearth — Unity, 100% course grade\n02 Torque Theory — Web development\n03 PrivateBrowser — Experimental", links:[["All projects","pages/projects.html"],["Beyond the Hearth","pages/projects/beyond-the-hearth.html"],["Torque Theory","pages/projects/torque-theory.html"],["PrivateBrowser","pages/projects/privatebrowser.html"]]},
  resume: {text: "Professional résumé available.", links:[["View résumé","pages/resume.html"],["Download PDF","assets/documents/Joshua_Shollenberger_Resume.pdf"]]},
  experience: {text: "University IT support, logistics, emergency response and operations.", links:[["Career timeline","pages/experience.html"]]},
  education: {text: "Montana State University — B.S. in Computer Science, expected December 2028\nSt. Ambrose University — B.A. in Human Performance and Fitness, December 2015", links:[["Education details","pages/about.html#education"]]},
  certifications: {text: "Cisco Linux Unhatched, Microsoft Office certifications, NREMT, and CDL are listed in my résumé. TryHackMe coursework is self-directed.", links:[["Certifications and training","pages/about.html#certifications"]]},
  contact: {text: "Connect with me via my professional profiles or email.", links:[["Contact page","pages/contact.html"]]},
  github: {text: "GitHub profile", links:[["Open GitHub","https://github.com/Charon3778"]]},
  linkedin: {text: "LinkedIn profile", links:[["Open LinkedIn","https://www.linkedin.com/in/josh-s-a29ab360/"]]},
  lab: {text: "Technical experiments and learning notes.", links:[["Technical Lab","pages/lab.html"]]}
});
if (feed && pause && terminal) {
  let index = 0, chars = 0, hold = 0, current = null;
  const cursor = document.createElement("span");
  cursor.className = "cursor";
  let interactive = false;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function updatePause() {
    pause.textContent = paused ? "Play" : "Pause";
    pause.setAttribute("aria-label", paused ? "Play terminal animation" : "Pause terminal animation");
    terminal.classList.toggle("paused", paused);
  }
  function tick() {
    if (paused || interactive || document.hidden) return;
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
  pause.hidden = false;
  pause.addEventListener("click", () => { paused = !paused; updatePause(); });
  updatePause();
  if (!paused) feed.replaceChildren(cursor);
  else { feed.replaceChildren(); for (const [kind,line] of lines.slice(4,12)) { const div = document.createElement("div"); div.className = "feed-line " + kind; div.textContent = (kind==="ok"?"[OK] ":"")+line; feed.append(div); } }
  pause.addEventListener("click", () => { if (!feed.contains(cursor)) feed.replaceChildren(cursor); });
  setInterval(tick, 65);

  if (modeButton && terminalState && consolePanel && log && form && input) {
    let history = [], historyIndex = 0, initialized = false;
    modeButton.hidden = false;

    function appendOutput(command, result) {
      const entry = document.createElement("div");
      entry.className = "terminal-entry";
      if (command) {
        const prompt = document.createElement("div");
        prompt.className = "terminal-entry-command";
        prompt.textContent = "josh@portfolio:~$ " + command;
        entry.append(prompt);
      }
      const output = document.createElement("div");
      output.className = "terminal-entry-output";
      output.textContent = result.text;
      for (const [label, url] of result.links || []) {
        const link = document.createElement("a");
        link.textContent = label + " →";
        link.href = url;
        if (url.startsWith("https://")) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        if (url.endsWith(".pdf")) link.download = "";
        output.append(link);
      }
      entry.append(output);
      log.append(entry);
      while (log.children.length > 30) log.firstElementChild.remove();
      log.scrollTop = log.scrollHeight;
    }

    function setMode(enabled) {
      interactive = enabled;
      terminal.classList.toggle("interactive", enabled);
      modeButton.textContent = enabled ? "Live feed" : "Interactive CLI";
      modeButton.setAttribute("aria-pressed", String(enabled));
      terminalState.textContent = enabled ? "CLI ACTIVE" : "PROFILE ACTIVE";
      feed.hidden = enabled;
      pause.hidden = enabled;
      consolePanel.hidden = !enabled;
      if (enabled) {
        if (!initialized) {
          appendOutput("", {text:"Portfolio shell — simulated, read-only commands. Type help to begin."});
          initialized = true;
        }
        input.focus();
      } else {
        modeButton.focus();
      }
    }

    function runCommand(raw) {
      // Only recognize exact, short ASCII command names (case-insensitive).
      // Never retain or display arbitrary visitor input, even as plain text.
      input.value = "";
      if (typeof raw !== "string" || raw.length > 100) {
        appendOutput("", {text:"Invalid command. Type help for available portfolio commands."});
        return;
      }
      const command = raw.trim().toLowerCase();
      if (!command) return;
      const allowed = /^[a-z]{1,20}$/.test(command) &&
        (command === "clear" || command === "feed" ||
          Object.prototype.hasOwnProperty.call(portfolioCommands, command));
      if (!allowed) {
        appendOutput("", {text:"Command not recognized. Type help for available portfolio commands."});
        return;
      }
      history.push(command);
      if (history.length > 50) history.shift();
      historyIndex = history.length;
      if (command === "clear") { log.replaceChildren(); return; }
      if (command === "feed") { setMode(false); return; }
      appendOutput(command, portfolioCommands[command]);
    }
    modeButton.addEventListener("click", () => setMode(!interactive));
    form.addEventListener("submit", event => { event.preventDefault(); runCommand(input.value); });
    consolePanel.querySelectorAll("[data-command]").forEach(button => {
      button.addEventListener("click", () => { runCommand(button.dataset.command); input.focus(); });
    });
    input.addEventListener("keydown", event => {
      if (event.key === "ArrowUp" && history.length) {
        event.preventDefault();
        historyIndex = Math.max(0, historyIndex - 1);
        input.value = history[historyIndex];
      } else if (event.key === "ArrowDown" && history.length) {
        event.preventDefault();
        historyIndex = Math.min(history.length, historyIndex + 1);
        input.value = history[historyIndex] || "";
      }
    });
  }
}
