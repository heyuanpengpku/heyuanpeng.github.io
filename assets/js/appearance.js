(() => {
  "use strict";
  const header = document.querySelector(".site-header");
  let scrollFrame = 0;
  function updateHeader() {
    scrollFrame = 0;
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
    },
    { passive: true },
  );
  updateHeader();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (
    reducedMotion.matches ||
    !("IntersectionObserver" in window) ||
    !Element.prototype.animate
  )
    return;
  const animations = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (reducedMotion.matches) return;
        // No persistent hidden styles: content remains readable if scripts fail,
        // an animation is interrupted, or a visitor opens a direct section link.
        const animation = entry.target.animate(
          [
            { opacity: 0.25, transform: "translateY(14px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(
      ".research-strip, .section-heading, .experience-grid, .recognition-grid, .contact-section",
    )
    .forEach((element) => {
      if (element.getBoundingClientRect().top >= window.innerHeight * 0.85)
        observer.observe(element);
    });
  function finishAnimations() {
    observer.disconnect();
    animations.forEach((animation) => animation.finish());
    animations.clear();
  }
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) finishAnimations();
  });
  window.addEventListener("beforeprint", finishAnimations);
})();

(() => {
  const dialog = document.getElementById("figure-preview");
  if (!dialog?.showModal) return;
  const image = dialog.querySelector("img");
  const title = dialog.querySelector("#figure-title");
  document.querySelectorAll("a.featured-image, a.publication-thumbnail, a.figure-link").forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.closest("article").querySelector("h3").textContent;
      image.alt = title.textContent;
      image.parentElement.href = link.href;
      image.src = link.href;
      dialog.showModal();
    });
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => image.removeAttribute("src"));
})();

// Only animate a visual copy. The verified values stay in the DOM and live region.
(() => {
  const metrics = document.querySelector(".metrics");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!metrics || reduced.matches || !window.IntersectionObserver) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    const start = performance.now();
    const numbers = metrics.querySelectorAll(".metric-number");
    function render(now) {
      const t = Math.min(1, (now - start) / 460);
      numbers.forEach(number => {
        const value = Number(number.textContent);
        if (t >= 1 || reduced.matches || !Number.isFinite(value)) delete number.dataset.count;
        else number.dataset.count = Math.round(value * (1 - (1 - t) ** 3));
      });
      if (t < 1 && !reduced.matches) requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  });
  observer.observe(metrics);
})();
