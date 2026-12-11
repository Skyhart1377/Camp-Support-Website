/* Camp-season countdown for the home page.
   Reads seasons from js/site-config.js. Dates are America/Phoenix (UTC−7).
   Visitors who prefer reduced motion get one still reading, with no timer.
*/
(function () {
  function phoenixStart(iso) {
    var parts = String(iso).split("-");
    if (parts.length !== 3) return new Date(NaN);
    var year = Number(parts[0]);
    var month = Number(parts[1]);
    var day = Number(parts[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return new Date(NaN);
    return new Date(Date.UTC(year, month - 1, day, 7, 0, 0));
  }

  function parseSeasons(list) {
    var parsed = [];
    for (var i = 0; i < list.length; i++) {
      var season = list[i];
      if (!season) continue;
      var startAt = phoenixStart(season.start);
      var endDay = phoenixStart(season.end);
      if (startAt.getTime() !== startAt.getTime() || endDay.getTime() !== endDay.getTime()) continue;
      var endAt = new Date(endDay.getTime() + 86400000);
      if (endAt.getTime() <= startAt.getTime()) continue;
      parsed.push({
        name: season.name || "Camp",
        startLabel: season.startLabel || season.start,
        endLabel: season.endLabel || season.end,
        startName: season.startName || "Teen 1",
        startAt: startAt,
        endAt: endAt
      });
    }
    parsed.sort(function (a, b) { return a.startAt - b.startAt; });
    return parsed;
  }

  function resolve(now) {
    var seasons = window.SITE_CONFIG && window.SITE_CONFIG.seasons;
    if (!seasons) return { mode: "unavailable" };
    var list = parseSeasons(seasons);
    if (!list.length) return { mode: "unavailable" };
    for (var i = 0; i < list.length; i++) {
      if (now < list[i].startAt) return { mode: "countdown", season: list[i] };
      if (now < list[i].endAt) return { mode: "in-session", season: list[i] };
    }
    return { mode: "coming-soon", season: list[list.length - 1] };
  }

  function remaining(target, now) {
    var ms = target.getTime() - now.getTime();
    if (ms < 0) ms = 0;
    var total = Math.floor(ms / 60000);
    return {
      days: Math.floor(total / 1440),
      hours: Math.floor((total % 1440) / 60),
      minutes: total % 60
    };
  }

  function pad(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function unitWord(value, singular, plural) {
    return value + " " + (value === 1 ? singular : plural);
  }

  function countdownLabel(parts, season) {
    return unitWord(parts.days, "day", "days") + ", "
      + unitWord(parts.hours, "hour", "hours") + ", and "
      + unitWord(parts.minutes, "minute", "minutes")
      + " until " + season.startName + " on " + season.startLabel;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function add(parent, tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function paintCountdown(season, parts) {
    kicker.textContent = season.name;
    title.textContent = season.startName;
    clear(panel);
    var group = add(panel, "div", "countdown-units");
    group.setAttribute("role", "timer");
    var fields = [
      ["days", "Days", String(parts.days)],
      ["hours", "Hours", pad(parts.hours)],
      ["minutes", "Minutes", pad(parts.minutes)]
    ];
    var nodes = {};
    for (var i = 0; i < fields.length; i++) {
      var block = add(group, "div", "countdown-block");
      block.setAttribute("aria-hidden", "true");
      nodes[fields[i][0]] = add(block, "span", "countdown-num", fields[i][2]);
      add(block, "span", "countdown-label", fields[i][1]);
    }
    group.setAttribute("aria-label", countdownLabel(parts, season));
    add(panel, "p", "countdown-note", "Until " + season.startName + " on " + season.startLabel + ".");
    add(panel, "p", "countdown-range", "Camp runs through " + season.endLabel + ".");
    units = { group: group, nodes: nodes, season: season };
  }

  function paintSession(season) {
    units = null;
    kicker.textContent = season.name;
    title.textContent = "Camp in session";
    clear(panel);
    add(panel, "p", "countdown-note", "Through " + season.endLabel + ".");
  }

  function paintComingSoon(season) {
    units = null;
    kicker.textContent = "Camp season";
    title.textContent = "Next summer dates coming soon";
    clear(panel);
    add(panel, "p", "countdown-note", season.name + " ended " + season.endLabel + ".");
  }

  function updateNumbers(season, parts) {
    if (!units) return;
    units.nodes.days.textContent = String(parts.days);
    units.nodes.hours.textContent = pad(parts.hours);
    units.nodes.minutes.textContent = pad(parts.minutes);
    units.group.setAttribute("aria-label", countdownLabel(parts, season));
  }

  function render() {
    var state = resolve(new Date());
    if (state.mode === "unavailable") return state.mode;
    if (state.mode !== shownMode) {
      shownMode = state.mode;
      if (state.mode === "countdown") paintCountdown(state.season, remaining(state.season.startAt, new Date()));
      else if (state.mode === "in-session") paintSession(state.season);
      else paintComingSoon(state.season);
      return state.mode;
    }
    if (state.mode === "countdown") updateNumbers(state.season, remaining(state.season.startAt, new Date()));
    return state.mode;
  }

  function disarm() {
    if (timer) window.clearTimeout(timer);
    if (pulse) window.clearInterval(pulse);
    timer = 0;
    pulse = 0;
  }

  function arm(mode) {
    disarm();
    if (mode !== "countdown" || motion.matches) return;
    var delay = 60000 - (Date.now() % 60000) + 40;
    timer = window.setTimeout(function () {
      timer = 0;
      var next = render();
      if (next !== "countdown") return;
      pulse = window.setInterval(function () {
        if (render() !== "countdown") disarm();
      }, 60000);
    }, delay);
  }

  function boot() {
    arm(render());
  }

  var card = document.getElementById("camp-countdown");
  if (!card || !window.SITE_CONFIG || !window.SITE_CONFIG.seasons) return;

  var kicker = card.querySelector("[data-countdown-kicker]");
  var title = card.querySelector("[data-countdown-title]");
  var panel = card.querySelector("[data-countdown-panel]");
  if (!kicker || !title || !panel) return;

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var timer = 0;
  var pulse = 0;
  var shownMode = "";
  var units = null;

  boot();
  window.addEventListener("pageshow", boot);
  window.addEventListener("pagehide", disarm);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") boot();
  });
  if (motion.addEventListener) motion.addEventListener("change", boot);
  else if (motion.addListener) motion.addListener(boot);
})();
