/* Fills the “Updated …” badges and the answered-prayer card from js/site-config.js. */
(function () {
  var config = window.SITE_CONFIG || {};

  var badges = document.querySelectorAll("[data-update-badge]");
  for (var i = 0; i < badges.length; i++) {
    var key = badges[i].getAttribute("data-update-badge");
    var source = config[key];
    var text = badges[i].querySelector("[data-update-text]");
    if (source && source.lastUpdated && text) text.textContent = source.lastUpdated;
  }

  var prayer = config.prayer;
  if (prayer) {
    var count = Number(prayer.answeredCount);
    if (count !== count || count === Infinity || count < 0) count = 0;
    count = Math.round(count);

    var countNodes = document.querySelectorAll("[data-answered-count]");
    for (var c = 0; c < countNodes.length; c++) countNodes[c].textContent = String(count);

    var nouns = document.querySelectorAll("[data-answered-noun]");
    for (var n = 0; n < nouns.length; n++) {
      nouns[n].textContent = count === 1 ? "answered prayer" : "answered prayers";
    }

    var card = document.querySelector("[data-answered-prayers]");
    var list = card ? card.querySelector("[data-answered-list]") : null;
    var empty = card ? card.querySelector("[data-answered-empty]") : null;
    var highlights = prayer.answeredHighlights || [];
    var kept = [];
    for (var h = 0; h < highlights.length; h++) {
      if (highlights[h]) kept.push(String(highlights[h]));
    }
    if (list) {
      while (list.firstChild) list.removeChild(list.firstChild);
      for (var itemIndex = 0; itemIndex < kept.length; itemIndex++) {
        var item = document.createElement("li");
        item.textContent = kept[itemIndex];
        list.appendChild(item);
      }
      list.hidden = kept.length === 0;
    }
    if (empty) empty.hidden = kept.length > 0;
  }

  var openers = document.querySelectorAll("[data-open-archive]");
  for (var o = 0; o < openers.length; o++) {
    openers[o].addEventListener("click", function (event) {
      var archive = document.getElementById("past-updates");
      if (!archive) return;
      event.preventDefault();
      archive.open = true;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      archive.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      var summary = archive.querySelector("summary");
      if (summary) summary.focus();
    });
  }
})();
