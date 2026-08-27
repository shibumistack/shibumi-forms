const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#1b130f" : "#f5f0e4");
};

(() => {
  let stored;
  try { stored = localStorage.getItem("shibumi-theme"); } catch {}
  const theme = stored === "light" || stored === "dark"
    ? stored
    : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(theme);
})();

function setMenu(open, focusToggle = false) {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  header?.classList.toggle("menu-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  if (focusToggle) menuToggle?.focus();
}

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-theme-toggle]")) return;
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  try { localStorage.setItem("shibumi-theme", theme); } catch {}
});

document.addEventListener("click", (event) => {
  const header = document.querySelector(".site-header");
  if (event.target.closest("[data-menu-toggle]")) {
    setMenu(!header?.classList.contains("menu-open"));
    return;
  }
  if (header?.classList.contains("menu-open") && event.target.closest("#primary-nav a, #primary-nav [data-theme-toggle]")) setMenu(false);
});

document.addEventListener("click", (event) => {
  for (const menu of document.querySelectorAll("details.stack-menu[open]")) {
    if (!menu.contains(event.target)) menu.open = false;
  }
});

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.getElementById(link.getAttribute("href").slice(1));
  if (!(target instanceof HTMLInputElement)) return;
  event.preventDefault();
  target.scrollIntoView({ block: "center", behavior: "smooth" });
  target.focus({ preventScroll: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const menu = document.querySelector("details.stack-menu[open]");
  if (menu) {
    menu.open = false;
    menu.querySelector("summary")?.focus();
    return;
  }
  if (document.querySelector(".site-header")?.classList.contains("menu-open")) setMenu(false, true);
});
