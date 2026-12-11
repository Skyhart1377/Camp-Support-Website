/* Percentage-only support wheel.
   Change raised and goal in js/site-config.js. This file turns them into
   a percent from 0 to 100. It never writes a dollar amount.

   735.13 is the circumference of the circle with r="117".
   Milestone ticks sit at 25%, 50%, and 75%.
   prefers-reduced-motion shows the final percent and ring immediately.
*/
(function () {
  var CIRCUMFERENCE = 735.13;
  var DURATION = 1400;

  function supportPercent(raised, goal) {
    var given = Number(raised);
    var target = Number(goal);
    if (!isFinite(given) || given < 0) given = 0;
    if (!isFinite(target) || target <= 0) return 0;
    var raw = Math.round((given / target) * 100);
    if (raw < 0) return 0;
    if (raw > 100) return 100;
    return raw;
  }

  window.SiteSupport = {
    percent: supportPercent,
    circumference: CIRCUMFERENCE
  };

  if (typeof document === "undefined" || !document.querySelectorAll) return;

  function now() {
    if (window.performance && window.performance.now) return window.performance.now();
    return Date.now();
  }

  function reducedMotion() {
    return !!(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function initWheel(root) {
    var ring = root.querySelector(".tracker-progress");
    var bar = root.querySelector('[role="progressbar"]');
    var percentText = root.querySelector(".tracker-percent");
    var note = root.querySelector("[data-support-note]");
    var ticks = root.querySelectorAll(".tracker-tick");
    if (!ring || !bar || !percentText) return;

    var support = (window.SITE_CONFIG && window.SITE_CONFIG.support) || {};
    var percent = supportPercent(support.raised, support.goal);
    var finalOffset = CIRCUMFERENCE - (CIRCUMFERENCE * percent) / 100;
    var reduce = reducedMotion();

    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(percent));
    bar.setAttribute("aria-valuetext", percent + " percent");
    bar.setAttribute("aria-label", "Support goal progress: " + percent + " percent");
    ring.style.setProperty("--tracker-offset", finalOffset + "px");
    ring.setAttribute("stroke-linecap", percent === 0 ? "butt" : "round");
    if (note) {
      note.hidden = percent !== 0;
      if (percent === 0) note.textContent = "Just getting started";
    }

    function setTicks(value) {
      for (var i = 0; i < ticks.length; i++) {
        var mark = Number(ticks[i].getAttribute("data-milestone"));
        ticks[i].classList.toggle("is-lit", value >= mark);
      }
    }

    function setVisual(value) {
      percentText.textContent = value + "%";
      setTicks(value);
    }

    function finishInstant() {
      setVisual(percent);
      ring.style.strokeDashoffset = finalOffset + "px";
    }

    function animate() {
      if (reduce || percent === 0) {
        finishInstant();
        return;
      }
      setVisual(0);
      ring.classList.add("is-drawn");
      var start = now();
      var raf = window.requestAnimationFrame || function (fn) {
        return window.setTimeout(function () {
          fn(now());
        }, 16);
      };
      function frame(time) {
        var t = Math.min(1, (time - start) / DURATION);
        var eased = 1 - Math.pow(1 - t, 3);
        setVisual(Math.round(percent * eased));
        if (t < 1) raf(frame);
        else setVisual(percent);
      }
      raf(frame);
    }

    if (reduce || percent === 0 || !("IntersectionObserver" in window)) {
      animate();
      return;
    }

    var started = false;
    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting && !started) {
            started = true;
            animate();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(root);
  }

  var wheels = document.querySelectorAll("[data-support-wheel]");
  for (var i = 0; i < wheels.length; i++) initWheel(wheels[i]);
})();
