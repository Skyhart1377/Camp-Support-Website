(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!header || !toggle || !nav) return;

  var label = toggle.querySelector(".visually-hidden");

  function setOpen(open, returnFocus) {
    var wasOpen = header.classList.contains("is-open");
    if (wasOpen === open) return;
    header.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (label) label.textContent = open ? "Close menu" : "Menu";
    if (!open && returnFocus) toggle.focus();
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true", false);
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setOpen(false, true);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!header.classList.contains("is-open")) return;
    setOpen(false, true);
  });

  document.addEventListener("click", function (event) {
    if (!header.classList.contains("is-open")) return;
    if (!header.contains(event.target)) setOpen(false, false);
  });

  var desktop = window.matchMedia("(min-width: 721px)");
  function closeIfDesktop() {
    if (desktop.matches) setOpen(false, false);
  }
  if (desktop.addEventListener) {
    desktop.addEventListener("change", closeIfDesktop);
  } else if (desktop.addListener) {
    desktop.addListener(closeIfDesktop);
  }
})();

(function () {
  var year = String(Math.max(2027, new Date().getFullYear()));
  var nodes = document.querySelectorAll("[data-copyright-year]");
  for (var i = 0; i < nodes.length; i++) nodes[i].textContent = year;
})();

(function () {
  var header = document.querySelector(".site-header");
  var topLink = document.querySelector(".back-to-top");
  if (!header && !topLink) return;

  var desktop = window.matchMedia("(min-width: 721px)");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle("is-scrolled", desktop.matches && y > 8);
    if (topLink) topLink.classList.toggle("is-visible", y > 480);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  if (desktop.addEventListener) desktop.addEventListener("change", onScroll);
  else if (desktop.addListener) desktop.addListener(onScroll);
})();
