/* Fills the "Updated …" badges and the answered-prayers card from js/site-config.js. */
(function () {
  if (typeof document === "undefined" || !window.SITE_CONFIG) return;

  var config = window.SITE_CONFIG;
  var badges = document.querySelectorAll("[data-update-badge]");
  for (var i = 0; i < badges.length; i++) {
    var key = badges[i].getAttribute("data-update-badge");
    var source = key === "support" ? config.support : config.prayer;
    var slot = badges[i].querySelector("[data-update-text]");
    if (slot && source && source.lastUpdated) slot.textContent = source.lastUpdated;
  }

  var card = document.querySelector("[data-answered-card]");
  if (!card || !config.prayer) return;

  var prayer = config.prayer;
  var count = Number(prayer.answeredCount);
  if (!isFinite(count) || count < 0) count = 0;
  count = Math.round(count);

  var countEl = card.querySelector("[data-answered-count]");
  var nounEl = card.querySelector("[data-answered-noun]");
  var list = card.querySelector("[data-answered-list]");
  if (countEl) countEl.textContent = String(count);
  if (nounEl) nounEl.textContent = count === 1 ? "prayer answered" : "prayers answered";
  if (!list) return;

  var highlights = prayer.answeredHighlights;
  list.textContent = "";
  if (!highlights || !highlights.length) {
    list.hidden = true;
    return;
  }
  for (var j = 0; j < highlights.length; j++) {
    var text = String(highlights[j] || "").replace(/^\s+|\s+$/g, "");
    if (!text) continue;
    var item = document.createElement("li");
    item.textContent = text;
    list.appendChild(item);
  }
  list.hidden = !list.children.length;
})();
