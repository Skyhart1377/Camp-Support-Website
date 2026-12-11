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

  var card = document.querySelector("[data-answered-prayers]");
  var prayer = config.prayer;
  if (!card || !prayer) return;

  var count = Number(prayer.answeredCount);
  if (count !== count || count === Infinity || count < 0) count = 0;
  count = Math.round(count);

  var countNode = card.querySelector("[data-answered-count]");
  var noun = card.querySelector("[data-answered-noun]");
  if (countNode) countNode.textContent = String(count);
  if (noun) noun.textContent = count === 1 ? "answered prayer" : "answered prayers";

  var list = card.querySelector("[data-answered-list]");
  var empty = card.querySelector("[data-answered-empty]");
  var highlights = prayer.answeredHighlights || [];
  var kept = [];
  for (var h = 0; h < highlights.length; h++) {
    if (highlights[h]) kept.push(String(highlights[h]));
  }
  if (list) {
    while (list.firstChild) list.removeChild(list.firstChild);
    for (var n = 0; n < kept.length; n++) {
      var item = document.createElement("li");
      item.textContent = kept[n];
      list.appendChild(item);
    }
    list.hidden = kept.length === 0;
  }
  if (empty) empty.hidden = kept.length > 0;
})();
