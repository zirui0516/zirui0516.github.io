const links = [...document.querySelectorAll('.nav-item[href^="#"]')];
if (links.length) {
  const header = document.querySelector(".top-nav");
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  let framePending = false;

  function markCurrentSection() {
    framePending = false;
    const offset = header.offsetHeight + 36;
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= offset) current = index;
    });
    links.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(markCurrentSection);
  }

  addEventListener("scroll", scheduleUpdate, { passive: true });
  addEventListener("resize", scheduleUpdate);
  addEventListener("pageshow", scheduleUpdate);
  document.fonts.ready.then(scheduleUpdate);
  markCurrentSection();
}
