(() => {
  "use strict";
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const beijingOffset = 8 * 60 * 60 * 1000;
  let button, timer, nextBoundary;

  function updateLabel() {
    if (!button) return;
    const zh = root.dataset.language === "zh";
    const label = root.dataset.theme === "dark"
      ? (zh ? "切换到浅色模式" : "Switch to light mode")
      : (zh ? "切换到深色模式" : "Switch to dark mode");
    button.title = label;
    button.setAttribute("aria-label", label);
  }

  function applyTheme(dark) {
    root.dataset.theme = dark ? "dark" : "light";
    if (themeColor) themeColor.content = dark ? "#171a1d" : "#f8f7f4";
    updateLabel();
  }

  function syncSchedule() {
    clearTimeout(timer);
    const now = Date.now();
    const next = new Date(now + beijingOffset);
    const hour = next.getUTCHours();
    const dark = hour >= 19 || hour < 7;
    next.setUTCHours(dark ? 7 : 19, 0, 0, 0);
    if (hour >= 19) next.setUTCDate(next.getUTCDate() + 1);
    const boundary = next.getTime() - beijingOffset;
    // Keep a manual choice across tab switches until the next 07:00 or 19:00.
    if (nextBoundary !== boundary) applyTheme(dark);
    nextBoundary = boundary;
    timer = setTimeout(syncSchedule, boundary - now + 50);
  }

  syncSchedule();
  document.addEventListener("DOMContentLoaded", () => {
    button = document.getElementById("theme-toggle");
    button.addEventListener("click", () => applyTheme(root.dataset.theme !== "dark"));
    document.addEventListener("site-language-change", updateLabel);
    updateLabel();
    button.hidden = false;
  });
  window.addEventListener("pageshow", syncSchedule);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncSchedule();
  });
})();
