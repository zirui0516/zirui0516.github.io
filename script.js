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

async function showPageViews() {
  const count = document.querySelector("[data-view-count]");
  const site = "https://zirui0516.github.io";
  if (!count || location.origin !== site) return;

  const query = new URLSearchParams({ url: site + "/", output: "json" });
  try {
    const response = await fetch(`https://hitscounter.dev/api/hit?${query}`, {
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout?.(10000)
    });
    if (!response.ok) return;
    const { total_hits: total } = await response.json();
    if (Number.isSafeInteger(total) && total > 0) {
      count.textContent = total.toLocaleString("en-US");
    }
  } catch {
    // Keep the dash if the service is unavailable. Retrying a hit could count it twice.
  }
}

showPageViews();
