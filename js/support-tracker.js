/* Support tracker totals.
   Change these two numbers, then refresh the Support page.
     SUPPORT_RAISED  dollars received so far
     SUPPORT_GOAL    fundraising goal, in dollars
   The ring, the percentage, and the "$X of $15,000" label all update from these.
   735.13 is the circumference of the circle with r="117" on the Support page.
*/
var SUPPORT_RAISED = 0;
var SUPPORT_GOAL = 15000;

(function () {
  var ring = document.getElementById("support-progress");
  var bar = document.getElementById("support-progressbar");
  var percentText = document.getElementById("support-percent");
  var amountText = document.getElementById("support-amount");
  var tracker = document.getElementById("support-tracker");
  if (!ring || !bar || !percentText || !amountText || !tracker) return;

  var raised = Number(SUPPORT_RAISED) || 0;
  var goal = Number(SUPPORT_GOAL) || 0;
  var percent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  var circumference = 735.13;
  var finalOffset = circumference - (circumference * percent) / 100;

  function dollars(amount) {
    var rounded = Math.max(0, Math.round(amount));
    return "$" + String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  var label = dollars(raised) + " of " + dollars(goal);
  percentText.textContent = percent + "%";
  amountText.textContent = label;
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", String(Math.max(0, Math.round(goal))));
  bar.setAttribute("aria-valuenow", String(Math.max(0, Math.round(raised))));
  bar.setAttribute("aria-valuetext", label);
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
