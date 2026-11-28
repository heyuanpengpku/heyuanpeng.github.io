(() => {
  "use strict";
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const beijingOffset = 8 * 60 * 60 * 1000;
  let timer;

  function updateTheme() {
    clearTimeout(timer);
    const now = Date.now();
    const beijingTime = new Date(now + beijingOffset);
    const hour = beijingTime.getUTCHours();
    const dark = hour >= 19 || hour < 7;
    root.dataset.theme = dark ? "dark" : "light";
    if (themeColor)
      themeColor.content = dark ? "#171a1d" : "#f8f7f4";

    // Schedule the next 07:00 or 19:00 boundary in Beijing time.
    const next = new Date(beijingTime);
    next.setUTCHours(dark ? 7 : 19, 0, 0, 0);
    if (hour >= 19) next.setUTCDate(next.getUTCDate() + 1);
    timer = setTimeout(updateTheme, next.getTime() - beijingOffset - now + 50);
  }

  updateTheme();
  window.addEventListener("pageshow", updateTheme);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateTheme();
  });
})();
