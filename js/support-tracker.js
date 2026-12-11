/* Support tracker totals.
   Change these two numbers, then refresh the Support page.
     SUPPORT_RAISED  dollars received so far
     SUPPORT_GOAL    fundraising goal, in dollars
*/
var SUPPORT_RAISED = 0;
var SUPPORT_GOAL = 15000;

(function () {
  var ring = document.getElementById("support-progress");
  var percentText = document.getElementById("support-percent");
  var tracker = document.getElementById("support-tracker");
  if (!ring || !percentText || !tracker) return;

  var raised = Number(SUPPORT_RAISED) || 0;
  var goal = Number(SUPPORT_GOAL) || 0;
  var percent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  var circumference = 735.13;
  var finalOffset = circumference - (circumference * percent) / 100;

  percentText.textContent = percent + "%";
  ring.style.setProperty("--tracker-offset", finalOffset + "px");
  if (percent === 0) ring.setAttribute("stroke-linecap", "butt");

  var hasAnimated = false;

  function draw() {
    if (hasAnimated) return;
    hasAnimated = true;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      ring.style.strokeDashoffset = finalOffset + "px";
      return;
    }
    ring.classList.add("is-drawn");
  }

  if (!("IntersectionObserver" in window)) {
    draw();
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !hasAnimated) {
          draw();
          observer.disconnect();
        }
      });
    },
    { threshold: 0.6 }
  );

  observer.observe(tracker);
})();
