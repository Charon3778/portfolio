const easterArt = () => import("./seasonal/easter/art.js");
const januaryArt = () => import("./seasonal/01-january/art.js");
const februaryArt = () => import("./seasonal/02-february/art.js?v=heart-1");
const marchArt = () => import("./seasonal/03-march/art.js");
const aprilArt = () => import("./seasonal/04-april/art.js");
const mayArt = () => import("./seasonal/05-may/art.js");
const juneArt = () => import("./seasonal/06-june/art.js");
const julyArt = () => import("./seasonal/07-july/art.js");
const augustArt = () => import("./seasonal/08-august/art.js");
const septemberArt = () => import("./seasonal/09-september/art.js");
const octoberArt = () => import("./seasonal/10-october/art.js");
const novemberArt = () => import("./seasonal/11-november/art.js");
const decemberArt = () => import("./seasonal/12-december/art.js");

// Edit this list to add or remove skills displayed on the homepage.
const lines = [
  ["cmd", "josh@portfolio:~$ initialize"],
  ["dim", "Configuring Skills Display…"],
  ["init", "Joshua Shollenberger"],
  ["init", "Computer Science Student"],
  ["cmd", "josh@portfolio:~$ list_skills"],
  ["skill", "IT Support & Troubleshooting"],
  ["skill", "Hardware / Software Maintenance"],
  ["skill", "Networking & Linux Environments"],
  ["skill", "HTML / CSS — Web Development"],
  ["skill", "C# / Unity — Game Development"],
  ["skill", "Blender — 3D Modeling"],
  ["learning", "Swift / Xcode"],
  ["skill", "Debugging & Problem-Solving"],
  ["cmd", "josh@portfolio:~$ projects"],
  ["complete", "Beyond the Hearth — 100% Grade"],
  ["complete", "Torque Theory — Web Design"],
  ["development", "PrivateBrowser — Experimental"],
  ["cmd", "josh@portfolio:~$ load_resume"],
  ["ready", "Professional Experience"],
  ["ready", "Education & Certifications"],
  ["ready", "Resume Available for Download"],
  ["cmd", "josh@portfolio:~$ status"],
  ["closing", "Always Learning. Always Building."]
];
const feedPrefixes = {
  init: "[INIT] ",
  ready: "[READY] ",
  skill: "✓ ",
  learning: "[LEARNING] ",
  complete: "[COMPLETE] ",
  development: "[IN DEVELOPMENT] "
};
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
  help: {text: "Available commands:\nwhoami, skills, projects, resume, experience, education, certifications, contact, linkedin, lab, clear, feed, month\n\nUse ↑ / ↓ to recall commands, or choose a shortcut."},
  whoami: {text: "Joshua Shollenberger\nComputer Science Student | IT Support & Operations", links:[["About me", "pages/about.html"]]},
  skills: {text: "Professional: IT support, Linux, networking, documentation.\nProjects: HTML/CSS, Unity/C#, Blender.\nLearning: cybersecurity, Swift, AI.", links:[["Explore skills directory","pages/about.html#skills"]]},
  projects: {text: "[COMPLETE] Beyond the Hearth — Unity, 100% course grade\n[COMPLETE] Torque Theory — Web development\n[IN DEVELOPMENT] PrivateBrowser — Experimental", links:[["All projects","pages/projects.html"],["Beyond the Hearth","pages/projects/beyond-the-hearth.html"],["Torque Theory","pages/projects/torque-theory.html"],["PrivateBrowser","pages/projects/privatebrowser.html"]]},
  resume: {text: "Professional resume available.", links:[["View resume","pages/resume.html"],["Download PDF","assets/documents/Joshua_Shollenberger_Resume.pdf"]]},
  experience: {text: "University IT support, logistics, emergency response and operations.", links:[["Career timeline","pages/experience.html"]]},
  education: {text: "Montana State University — B.S. in Computer Science, expected December 2028\nSt. Ambrose University — B.A. in Human Performance and Fitness, December 2015", links:[["Education details","pages/about.html#education"]]},
  certifications: {text: "Cisco Linux Unhatched, Microsoft Office certifications, NREMT, and CDL are listed in my resume. TryHackMe coursework is self-directed.", links:[["Certifications and training","pages/about.html#certifications"]]},
  contact: {text: "Connect with me via my professional profiles or email.", links:[["Contact page","pages/contact.html"]]},
  linkedin: {text: "LinkedIn profile", links:[["Open LinkedIn","https://www.linkedin.com/in/josh-s-a29ab360/"]]},
  lab: {text: "Technical experiments and learning notes.", links:[["Technical Lab","pages/lab.html"]]}
});
const seasonalHoldTicks = Math.ceil(30_000 / 65);
const seasonalExitTicks = Math.ceil(650 / 65);
const seasonalArt = {
  "01": januaryArt,
  "02": februaryArt,
  "03": marchArt,
  "04": aprilArt,
  "05": mayArt,
  "06": juneArt,
  "07": julyArt,
  "08": augustArt,
  "09": septemberArt,
  "10": octoberArt,
  "11": novemberArt,
  "12": decemberArt,
};
const monthNames = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" });
const monthCommands = new Map(
  Object.keys(seasonalArt).sort().map(month => {
    const name = monthNames.format(new Date(Date.UTC(2026, Number(month) - 1, 1)));
    return [name.toLowerCase(), month];
  })
);
const dateInMontana = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Denver"
});

// Gregorian Easter calculation (Oudin algorithm).
function easterSunday(year) {
  const century = Math.floor(year / 100);
  const goldenNumber = year % 19;
  const paschalMoon = (century - Math.floor(century / 4) -
    Math.floor((century - Math.floor((century - 17) / 25)) / 3) +
    19 * goldenNumber + 15) % 30;
  const correction = Math.floor(paschalMoon / 28);
  const moonOffset = paschalMoon - correction *
    (1 - correction * Math.floor(29 / (paschalMoon + 1)) *
    Math.floor((21 - goldenNumber) / 11));
  const weekday = (year + Math.floor(year / 4) + moonOffset + 2 - century +
    Math.floor(century / 4)) % 7;
  const offset = moonOffset - weekday;
  const month = 3 + Math.floor((offset + 40) / 44);
  return Date.UTC(year, month - 1, offset + 28 - 31 * Math.floor(month / 4));
}

function currentSeason(now = Date.now()) {
  const parts = Object.fromEntries(dateInMontana.formatToParts(now).map(part => [part.type, part.value]));
  const year = Number(parts.year);
  const today = Date.UTC(year, Number(parts.month) - 1, Number(parts.day));
  const daysUntilEaster = (easterSunday(year) - today) / 86_400_000;
  return daysUntilEaster >= 0 && daysUntilEaster < 7 ? "easter" : parts.month;
}

function createSeasonalArt(month) {
  const art = document.createElement("pre");
  art.className = "feed-seasonal-art";
  art.dataset.month = month;
  art.setAttribute("role", "img");
  art.setAttribute("aria-label", month === "easter" ? "Easter terminal art" : "Seasonal terminal art for month " + month);
  const load = month === "easter" ? easterArt : seasonalArt[month];
  load().then(({ default: rows }) => {
    let light = 0;
    const columns = Math.max(15, ...rows.map(row => row.length));
    art.style.setProperty("--art-columns", columns);
    for (const character of rows.map(row => row.padEnd(columns)).join("\n")) {
      if (character === "o" || character === "★") {
        const ornament = document.createElement("span");
        ornament.className = character === "★" ? "tree-star" : "tree-light-" + (light++ % 4);
        ornament.textContent = character === "★" ? character : "●";
        art.append(ornament);
      } else {
        art.append(character);
      }
    }
  }).catch(() => {
    art.removeAttribute("role");
    art.removeAttribute("aria-label");
    art.textContent = "Seasonal art unavailable.";
  });
  return art;
}

if (feed && pause && terminal) {
  let index = 0, chars = 0, hold = 0, current = null;
  const cursor = document.createElement("span");
  cursor.className = "cursor";
  let interactive = false;
  let seasonalMonth = null;

  function showSeasonalArt(month) {
    seasonalMonth = month;
    feed.classList.remove("feed-seasonal-exit");
    feed.replaceChildren(createSeasonalArt(month));
    hold = seasonalHoldTicks;
  }

  function trimFeed() {
    while (feed.scrollHeight > feed.clientHeight && feed.children.length > 2) {
      feed.firstElementChild.remove();
    }
  }

  function showStaticFeed() {
    feed.replaceChildren();
    for (const [kind, line] of lines.slice(4, 12)) {
      const div = document.createElement("div");
      div.className = "feed-line " + kind;
      div.textContent = (feedPrefixes[kind] ?? "") + line;
      feed.append(div);
    }
  }

  function expireSeasonalArt() {
    if (seasonalMonth && currentSeason() !== seasonalMonth) {
      feed.replaceChildren();
      seasonalMonth = null;
      hold = 0;
      if (paused) showStaticFeed();
    }
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;
  motion.addEventListener("change", event => {
    if (event.matches) {
      paused = true;
      updatePause();
    }
  });
  function updatePause() {
    pause.textContent = paused ? "Play" : "Pause";
    pause.setAttribute("aria-label", paused ? "Play terminal animation" : "Pause terminal animation");
    terminal.classList.toggle("paused", paused);
  }
  function tick() {
    expireSeasonalArt();
    if (paused || interactive || document.hidden) return;
    if (hold > 0) { hold--; return; }
    if (index >= lines.length) {
      const month = currentSeason();
      if (feed.classList.contains("feed-seasonal-exit") && month) {
        showSeasonalArt(month);
        return;
      }
      feed.classList.remove("feed-seasonal-exit");
      index = 0; chars = 0; current = null;
      feed.replaceChildren(cursor);
      seasonalMonth = null;
    }
    const [kind, line] = lines[index];
    if (!current) {
      current = document.createElement("div");
      current.className = "feed-line " + kind;
      feed.insertBefore(current, cursor);
    }
    chars += 2;
    current.replaceChildren();
    if (feedPrefixes[kind]) {
      const tag = document.createElement("span");
      tag.className = "ok";
      tag.textContent = feedPrefixes[kind];
      current.append(tag);
    }
    current.append(document.createTextNode(line.slice(0,chars)));
    trimFeed();
    if (chars >= line.length) {
      index++; chars = 0; current = null;
      hold = index === lines.length ? 45 : 6;
      if (index === lines.length && currentSeason()) {
        feed.classList.add("feed-seasonal-exit");
        hold = seasonalExitTicks;
      }
    }
  }
  pause.hidden = false;
  pause.addEventListener("click", () => { paused = !paused; updatePause(); });
  updatePause();
  if (!paused) feed.replaceChildren(cursor);
  else {
    const seasonal = currentSeason();
    showStaticFeed();
    if (seasonal) {
      index = lines.length;
      showSeasonalArt(seasonal);
    }
  }
  pause.addEventListener("click", () => { if (!seasonalMonth && !feed.contains(cursor)) feed.replaceChildren(cursor); });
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
      if (result.month) {
        output.append(createSeasonalArt(result.month));
      }
      if (result.showMonths) {
        const shortcuts = document.createElement("div");
        shortcuts.className = "terminal-shortcuts terminal-month-shortcuts";
        for (const name of monthCommands.keys()) {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = name;
          button.addEventListener("click", () => {
            runCommand(name);
            input.focus();
          });
          shortcuts.append(button);
        }
        output.append(shortcuts);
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
      const month = monthCommands.get(command);
      const allowed = /^[a-z]{1,20}$/.test(command) &&
        (command === "clear" || command === "feed" || command === "month" || command === "easter" || month ||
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
      if (command === "month") {
        appendOutput(command, { text: "Choose a month or type its name.", showMonths: true });
        return;
      }
      if (command === "easter") {
        appendOutput(command, { text: "Easter rabbit", month: "easter" });
        return;
      }
      if (month) {
        const title = command[0].toUpperCase() + command.slice(1);
        appendOutput(command, { text: title, month });
        return;
      }
      if (command === "help") {
        appendOutput(command, {
          text: portfolioCommands.help.text + "\n\nSeasonal art: type a month name or easter.\n" +
            [...monthCommands.keys(), "easter"].join(", ")
        });
        return;
      }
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
