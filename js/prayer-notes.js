/* Turns a [Praise: ...] note in a prayer request into a highlighted callout.
   The prayer list itself stays plain text in the HTML so it is easy to edit. */
(function () {
  var items = document.querySelectorAll(".prayer-list li");
  items.forEach(function (li) {
    var text = li.textContent;
    var match = text.match(/\[Praise:\s*([^\]]+)\]/);
    if (!match) return;
    var note = match[1].trim();
    var before = text.slice(0, match.index).replace(/\s+$/, "");
    li.textContent = "";
    if (before) li.appendChild(document.createTextNode(before + " "));
    var callout = document.createElement("span");
    callout.className = "praise-note";
    var kicker = document.createElement("span");
    kicker.className = "praise-kicker";
    kicker.textContent = "Praise";
    callout.appendChild(kicker);
    callout.appendChild(document.createTextNode(" " + note));
    li.appendChild(callout);
  });
})();
