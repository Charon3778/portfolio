(() => {
  const section = document.querySelector("#featured-projects");
  if (!section) return;
  const root = section.querySelector(".showcase");
  const stage = root.querySelector(".showcase-stage");
  const slides = [...stage.querySelectorAll("article")];
  if (slides.length < 2) return;
  const images = slides.map(slide => slide.querySelector("img"));
  const copies = slides.map(slide => slide.querySelector(".showcase-copy"));
  const play = root.querySelector("[data-play]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0, timer, busy = false, hovering = false, visible = false;
  let paused = motion.matches;
  const thumbs = slides.map((slide, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Show " + slide.querySelector("h3").textContent);
    const thumb = images[i].cloneNode();
    thumb.alt = "";
    button.append(thumb);
    button.addEventListener("click", () => select(i));
    root.querySelector(".showcase-thumbs").append(button);
    return button;
  });

  function schedule() {
    clearTimeout(timer);
    play.textContent = paused ? "▶" : "Ⅱ";
    play.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    if (!paused && !busy && visible && section.open && !document.hidden && !hovering) {
      timer = setTimeout(() => select(current + 1), 8000);
    }
  }

  // Use a single, stable footer link so it stays in sync with the active slide.
  const destinations = copies.map(copy => copy.querySelector("a.button"));
  const controls = root.querySelector(".showcase-controls");
  const all = section.querySelector("summary a");
  const study = destinations[0].cloneNode(true);
  const links = document.createElement("div");
  links.className = "showcase-links";
  links.append(all, study);
  controls.append(links);
  destinations.forEach(link => link.remove());

  function show(index) {
    study.href = destinations[index].href;
    study.setAttribute("aria-label", "View case study for " + slides[index].querySelector("h3").textContent);
    current = index;
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === index);
      slide.classList.remove("entering");
      slide.inert = i !== index;
      thumbs[i].setAttribute("aria-current", String(i === index));
    });
    const number = n => String(n).padStart(2, "0");
    root.querySelector(".showcase-count").textContent = number(index + 1) + " / " + number(slides.length);
  }

  async function select(target) {
    const next = (target + slides.length) % slides.length;
    if (busy || current === next) return;
    busy = true;
    clearTimeout(timer);
    const animations = [];
    try {
      if (motion.matches || !stage.animate) return;
      const sign = next === (current + 1) % slides.length ? 1 : -1;
      // Sample one continuous curve. At the midpoint the two scaled
      // images are 78% of a frame apart and each is 72% wide.
      const outgoing = [], incoming = [];
      for (let step = 0; step <= 40; step++) {
        const t = step / 40;
        const scale = 1 - .28 * Math.sin(Math.PI * t) ** 2;
        const distance = .78 + .34 * Math.cos(Math.PI * t) ** 2;
        const pose = x => ({
          transform: 'translate3d(' + (x * distance * sign * 100) + '%,0,0) scale(' + scale + ')'
        });
        outgoing.push(pose(-t));
        incoming.push(pose(1 - t));
      }
      const options = {duration:1100, easing:"ease-in-out", fill:"both"};
      slides[next].classList.add("entering");
      root.classList.add("moving");
      // The old image clears the clip completely before its transform resets.
      // Both images share a timeline, including the last-to-first transition.
      animations.push(
        images[current].animate(outgoing, options),
        images[next].animate(incoming, options),
        copies[current].animate([{opacity:1},{opacity:0,offset:.48},{opacity:0}], options),
        copies[next].animate([{opacity:0},{opacity:0,offset:.48},{opacity:1}], options)
      );
      await Promise.all(animations.map(animation => animation.finished));
    } catch (error) {
      if (error.name !== "AbortError") console.warn("Project animation skipped", error);
    } finally {
      show(next);
      animations.forEach(animation => animation.cancel());
      root.classList.remove("moving");
      busy = false;
      schedule();
    }
  }

  root.querySelector("[data-prev]").addEventListener("click", () => select(current - 1));
  root.querySelector("[data-next]").addEventListener("click", () => select(current + 1));
  play.addEventListener("click", () => { paused = !paused; schedule(); });
  root.addEventListener("focusin", event => {
    if (event.target !== play || play.matches(":focus-visible")) { paused = true; schedule(); }
  });
  stage.addEventListener("pointerenter", event => {
    hovering = event.pointerType === "mouse";
    schedule();
  });
  stage.addEventListener("pointerleave", () => { hovering = false; schedule(); });
  let start;
  stage.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) {
      paused = true;
      schedule();
      select(current - Math.sign(dx));
    }
  }, {passive:true});

  section.addEventListener("toggle", schedule);
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", () => { paused = motion.matches; schedule(); });
  images.forEach(image => image.decode?.().catch(() => {}));
  show(0);
  root.classList.add("ready");
  root.querySelector(".showcase-controls").hidden = false;
  if (!("IntersectionObserver" in window)) visible = true;
  else {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      schedule();
    }, {threshold:.25}).observe(stage);
  }
  schedule();
})();
