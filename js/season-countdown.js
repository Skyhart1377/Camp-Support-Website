/* Camp-season countdown for the home page.
   Reads seasons from js/site-config.js. Dates are America/Phoenix (UTC-7).
   Respects prefers-reduced-motion: the numbers are set once and do not tick.
*/
(function () {
  var DAY_MS = 86400000;
  var MINUTE_MS = 60000;

  function phoenixStart(iso) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!parts) return null;
    var year = Number(parts[1]);
    var month = Number(parts[2]);
    var day = Number(parts[3]);
    var probe = new Date(Date.UTC(year, month - 1, day));
    if (
      probe.getUTCFullYear() !== year ||
      probe.getUTCMonth() !== month - 1 ||
      probe.getUTCDate() !== day
    ) {
      return null;
    }
    return Date.UTC(year, month - 1, day, 7, 0, 0, 0);
  }

  function phoenixEndExclusive(iso) {
    var start = phoenixStart(iso);
    if (start === null) return null;
    return start + DAY_MS;
  }

  function splitRemaining(ms) {
    var total = Math.max(0, Math.floor(ms / MINUTE_MS));
    return {
      days: Math.floor(total / 1440),
      hours: Math.floor((total % 1440) / 60),
      minutes: total % 60
    };
  }

  function seasonState(nowMs, seasons) {
    var list = [];
    var source = seasons || [];
    for (var i = 0; i < source.length; i++) {
      var season = source[i];
      if (!season) continue;
      var start = phoenixStart(season.start);
      var end = phoenixEndExclusive(season.end);
      if (start === null || end === null || end <= start) continue;
      list.push({ season: season, start: start, end: end });
    }
    list.sort(function (a, b) {
      return a.start - b.start;
    });

    for (var j = 0; j < list.length; j++) {
      var item = list[j];
      if (nowMs < item.start) {
        return {
          mode: "countdown",
          season: item.season,
          parts: splitRemaining(item.start - nowMs)
        };
      }
      if (nowMs < item.end) {
        return { mode: "session", season: item.season, parts: null };
      }
    }
    return { mode: "fallback", season: null, parts: null };
  }

  window.SiteSeason = {
    stateAt: seasonState,
    phoenixStart: phoenixStart,
    splitRemaining: splitRemaining
  };

  if (typeof document === "undefined" || !document.getElementById) return;

  var card = document.getElementById("season-countdown");
  if (!card || !window.SITE_CONFIG) return;

  var fallback = card.querySelector(".countdown-fallback");
  var live = card.querySelector(".countdown-live");
  if (!fallback || !live) return;

  var daysEl = card.querySelector("[data-days]");
  var hoursEl = card.querySelector("[data-hours]");
  var minutesEl = card.querySelector("[data-minutes]");
  var eventEl = card.querySelector("[data-countdown-event]");
  var dateEl = card.querySelector("[data-countdown-date]");
  var statusEl = card.querySelector("[data-countdown-status]");
  var rangeEl = card.querySelector("[data-session-range]");
  var timeoutId = 0;
  var intervalId = 0;
  var motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function pad(value) {
    var n = Math.max(0, value);
    return (n < 10 ? "0" : "") + n;
  }

  function plural(n, word) {
    return n + " " + word + (n === 1 ? "" : "s");
  }

  function show(mode) {
    var panels = live.querySelectorAll("[data-state]");
    for (var i = 0; i < panels.length; i++) {
      panels[i].hidden = panels[i].getAttribute("data-state") !== mode;
    }
    card.classList.toggle("is-countdown", mode === "countdown");
    card.classList.toggle("is-in-session", mode === "session");
    card.classList.toggle("is-fallback", mode === "fallback");
    fallback.hidden = true;
    live.hidden = false;
  }

  function paint(state) {
    if (state.mode === "countdown" && state.parts && state.season) {
      var parts = state.parts;
      var name = state.season.startName || "Camp";
      var label = state.season.startLabel || state.season.start || "";
      if (daysEl) daysEl.textContent = String(parts.days);
      if (hoursEl) hoursEl.textContent = pad(parts.hours);
      if (minutesEl) minutesEl.textContent = pad(parts.minutes);
      if (eventEl) eventEl.textContent = name;
      if (dateEl) dateEl.textContent = label;
      if (statusEl) {
        statusEl.textContent =
          plural(parts.days, "day") +
          ", " +
          plural(parts.hours, "hour") +
          ", and " +
          plural(parts.minutes, "minute") +
          " until " +
          name +
          " on " +
          label +
          ".";
      }
      show("countdown");
      return;
    }
    if (state.mode === "session" && state.season) {
      if (rangeEl) {
        rangeEl.textContent = state.season.endLabel ? "Through " + state.season.endLabel : "";
      }
      show("session");
      return;
    }
    show("fallback");
  }

  function current() {
    return seasonState(Date.now(), window.SITE_CONFIG.seasons);
  }

  function clearClock() {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
      timeoutId = 0;
    }
    if (intervalId) {
      window.clearInterval(intervalId);
      intervalId = 0;
    }
  }

  function reduced() {
    return !!(motionQuery && motionQuery.matches);
  }

  function arm() {
    clearClock();
    if (reduced()) return;
    var wait = MINUTE_MS - (Date.now() % MINUTE_MS);
    timeoutId = window.setTimeout(function () {
      timeoutId = 0;
      if (reduced()) return;
      if (current().mode !== "countdown") {
        paint(current());
        return;
      }
      paint(current());
      intervalId = window.setInterval(function () {
        var state = current();
        paint(state);
        if (reduced() || state.mode !== "countdown") clearClock();
      }, MINUTE_MS);
    }, wait);
  }

  function onMotionChange() {
    if (reduced()) {
      clearClock();
      paint(current());
      return;
    }
    if (!timeoutId && !intervalId && current().mode === "countdown") arm();
  }

  var initial = current();
  paint(initial);
  if (initial.mode === "countdown") arm();

  if (motionQuery) {
    if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
  }
})();
