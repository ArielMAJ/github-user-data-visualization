// Runs before the page is drawn, so that it never starts in the wrong mode. The rest is in src/lib/theme.ts
(function () {
  var chosen = null;
  try {
    // Another website can choose them for this visit, with `?theme=dark&language=pt-BR`
    var address = new URL(location.href);
    ["theme", "language"].forEach(function (key) {
      var asked = address.searchParams.get(key);
      if (!asked) return;
      sessionStorage.setItem(key, asked);
      address.searchParams.delete(key);
      history.replaceState(history.state, "", address);
    });
    chosen = sessionStorage.getItem("theme") || localStorage.getItem("theme");
  } catch (error) {
    // Without storage, it follows the device
  }
  var dark =
    chosen === "dark" ||
    (chosen !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.mode = dark ? "dark" : "light";
})();
