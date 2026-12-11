/* "Share this page" copies the current URL, or opens the system
   share sheet on a phone when the browser offers one.
*/
(function () {
  var buttons = document.querySelectorAll("[data-share]");
  if (!buttons.length) return;

  function announce(status) {
    if (!status) return;
    status.textContent = "Link copied!";
    window.clearTimeout(status._hide);
    status._hide = window.setTimeout(function () {
      status.textContent = "";
    }, 2200);
  }

  function legacyCopy(url) {
    var field = document.createElement("textarea");
    field.value = url;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  function copy(url, status) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        announce(status);
      }).catch(function () {
        if (legacyCopy(url)) announce(status);
      });
      return;
    }
    if (legacyCopy(url)) announce(status);
  }

  function onClick(event) {
    var button = event.currentTarget;
    var status = button.parentNode.querySelector("[data-share-status]");
    var url = window.location.href;
    var mobile = window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;
    if (mobile && navigator.share) {
      navigator.share({ title: document.title, url: url }).catch(function (error) {
        if (error && error.name === "AbortError") return;
        copy(url, status);
      });
      return;
    }
    copy(url, status);
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", onClick);
  }
})();
