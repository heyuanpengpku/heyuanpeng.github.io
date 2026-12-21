(() => {
  "use strict";
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const beijingOffset = 8 * 60 * 60 * 1000;
  let timer;
  let mode = "auto";
  try {
    const saved = localStorage.getItem("site-theme");
    if (["light", "dark"].includes(saved)) mode = saved;
  } catch (_) { /* Use the Beijing schedule without storage. */ }

  function updateTheme() {
    clearTimeout(timer);
    const now = Date.now();
    const beijingTime = new Date(now + beijingOffset);
    const hour = beijingTime.getUTCHours();
    const dark = mode === "auto" ? hour >= 19 || hour < 7 : mode === "dark";
    root.dataset.mode = mode;
    root.dataset.theme = dark ? "dark" : "light";
    if (themeColor)
      themeColor.content = dark ? "#171a1d" : "#f8f7f4";

    if (mode !== "auto") return;
    // Schedule the next 07:00 or 19:00 boundary in Beijing time.
    const next = new Date(beijingTime);
    next.setUTCHours(dark ? 7 : 19, 0, 0, 0);
    if (hour >= 19) next.setUTCDate(next.getUTCDate() + 1);
    timer = setTimeout(updateTheme, next.getTime() - beijingOffset - now + 50);
  }

  updateTheme();
  document.addEventListener("DOMContentLoaded", () => {
    const picker = document.getElementById("theme-mode");
    picker.value = mode;
    picker.parentElement.hidden = false;
    function label() {
      const labels = root.dataset.language === "zh"
        ? ["自动（北京时间）", "浅色", "深色"]
        : ["Automatic (Beijing time)", "Light", "Dark"];
      Array.from(picker.options).forEach((option, i) => option.text = labels[i]);
      picker.title = labels[picker.selectedIndex];
    }
    picker.addEventListener("change", () => {
      mode = picker.value;
      try { localStorage.setItem("site-theme", mode); } catch (_) {}
      updateTheme();
      label();
    });
    document.addEventListener("site-language-change", label);
    label();
  });
  window.addEventListener("pageshow", updateTheme);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateTheme();
  });
})();
