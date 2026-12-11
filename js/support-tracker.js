/* Support rings for the Support page and the home highlight.
   Change raised and goal in js/site-config.js. This file only turns those
   numbers into a percentage. It never writes a dollar amount.
   735.13 is the circumference of the circle with r="117" on the Support page.
   289.03 is the circumference of the compact circle with r="46".
*/
(function () {
  var FULL_RING = 735.13;
  var COMPACT_RING = 289.03;

  function percentFromConfig() {
    var support = window.SITE_CONFIG && window.SITE_CONFIG.support;
    var raised = support ? Number(support.raised) : 0;
    var goal = support ? Number(support.goal) : 0;
    if (raised !== raised || raised === Infinity || raised < 0) raised = 0;
    if (goal !== goal || goal === Infinity || goal <= 0) return 0;
    var percent = (raised / goal) * 100;
    if (percent < 0) return 0;
    if (percent > 100) return 100;
    return percent;
  }

  function animateCount(from, to, duration, onFrame, onDone) {
    var start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = duration <= 0 ? 1 : Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      onFrame(from + (to - from) * eased);
      if (t < 1) window.requestAnimationFrame(frame);
      else onDone();
    }
    window.requestAnimationFrame(frame);
  }

  function setup(root) {
    var ring = root.querySelector(".tracker-progress");
    var bar = root.querySelector("[role='progressbar']");
    var percentText = root.querySelector(".tracker-percent");
    var caption = root.querySelector("[data-support-caption]");
    var ticks = root.querySelectorAll(".tracker-tick");
    if (!ring || !bar || !percentText) return;

    var circumference = root.classList.contains("tracker-compact") ? COMPACT_RING : FULL_RING;
    var target = percentFromConfig();
    var shown = Math.round(target);
    var finalOffset = circumference - (circumference * target) / 100;
    var started = false;

    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(shown));
    bar.setAttribute("aria-valuetext", shown + " percent");
    bar.setAttribute("aria-label", "Support goal progress: " + shown + " percent");
    ring.style.setProperty("--tracker-offset", finalOffset + "px");
    ring.setAttribute("stroke-linecap", target === 0 ? "butt" : "round");
    ring.classList.toggle("is-empty", target === 0);

    function paint(value) {
      var rounded = Math.round(value);
      percentText.textContent = rounded + "%";
      if (caption) caption.textContent = rounded === 0 ? "Just getting started" : "Support raised";
      for (var i = 0; i < ticks.length; i++) {
        var mark = Number(ticks[i].getAttribute("data-milestone"));
        ticks[i].classList.toggle("is-lit", value >= mark);
      }
    }

    function go() {
      if (started) return;
      started = true;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce || target === 0) {
        paint(target);
        ring.style.strokeDashoffset = finalOffset + "px";
        return;
      }
      paint(0);
      ring.classList.add("is-drawn");
      animateCount(0, target, 1500, paint, function () { paint(target); });
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      go();
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          go();
          observer.disconnect();
          return;
        }
      }
    }, { threshold: 0.35 });
    observer.observe(root);
  }

  var wheels = document.querySelectorAll("[data-support-wheel]");
  for (var i = 0; i < wheels.length; i++) setup(wheels[i]);
})();
