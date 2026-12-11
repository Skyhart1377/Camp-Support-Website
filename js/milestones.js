/* Horizontal milestone carousel on About Me.
   Timeline buttons, arrows, keyboard arrows, and touch swipes
   share one slide index. Reduced motion skips the slide animation
   and uses an instant scroll.
*/
(function () {
  document.documentElement.classList.add("js");
  var root = document.getElementById("milestone-stage");
  if (!root) return;

  var buttons = root.querySelectorAll("[data-milestone]");
  var slides = root.querySelectorAll("[data-milestone-slide]");
  var track = root.querySelector("[data-milestone-track]");
  var viewport = root.querySelector("[data-milestone-viewport]");
  var prev = root.querySelector("[data-milestone-prev]");
  var next = root.querySelector("[data-milestone-next]");
  var live = root.querySelector("[data-milestone-live]");
  if (!buttons.length || buttons.length !== slides.length || !track || !viewport) return;

  var index = 0;
  var booted = false;
  var startX = 0;
  var startY = 0;
  var tracking = false;

  function reduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function go(nextIndex, shouldScroll) {
    if (nextIndex < 0 || nextIndex >= slides.length) return;
    var changed = !booted || nextIndex !== index;
    index = nextIndex;
    if (changed) {
      track.style.transform = "translate3d(" + (-index * 100) + "%, 0, 0)";
      for (var i = 0; i < slides.length; i++) {
        var on = i === index;
        buttons[i].classList.toggle("is-active", on);
        buttons[i].setAttribute("aria-selected", on ? "true" : "false");
        buttons[i].tabIndex = on ? 0 : -1;
        slides[i].setAttribute("aria-hidden", on ? "false" : "true");
        if ("inert" in slides[i]) slides[i].inert = !on;
      }
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
      if (booted && live) live.textContent = buttons[index].getAttribute("aria-label") || "";
      booted = true;
    }
    if (!shouldScroll) return;
    var rect = viewport.getBoundingClientRect();
    var inView = rect.top >= 72 && rect.bottom <= window.innerHeight;
    if (inView) return;
    viewport.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
  }

  function step(delta, shouldScroll) {
    go(index + delta, shouldScroll);
  }

  for (var b = 0; b < buttons.length; b++) {
    buttons[b].addEventListener("click", function (event) {
      var value = Number(event.currentTarget.getAttribute("data-milestone"));
      go(value, true);
    });
  }

  if (prev) prev.addEventListener("click", function () { step(-1, false); });
  if (next) next.addEventListener("click", function () { step(1, false); });

  root.addEventListener("keydown", function (event) {
    var key = event.key;
    if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Home" && key !== "End") return;
    var target = event.target;
    if (!target || !root.contains(target)) return;
    if (target.closest && target.closest("a")) return;
    event.preventDefault();
    if (key === "Home") go(0, true);
    else if (key === "End") go(slides.length - 1, true);
    else step(key === "ArrowRight" ? 1 : -1, true);
    if (document.activeElement && document.activeElement.getAttribute("data-milestone") != null) {
      buttons[index].focus();
    }
  });

  viewport.addEventListener("touchstart", function (event) {
    if (event.touches.length !== 1) return;
    tracking = true;
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  }, { passive: true });

  viewport.addEventListener("touchend", function (event) {
    if (!tracking) return;
    tracking = false;
    var touch = event.changedTouches[0];
    var dx = touch.clientX - startX;
    var dy = touch.clientY - startY;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 1 : -1, false);
  }, { passive: true });

  viewport.addEventListener("touchcancel", function () {
    tracking = false;
  }, { passive: true });

  go(0, false);
})();
