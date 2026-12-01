/* SIDEL shared look: right-align every table cell that holds only a figure, on both pages, as tables render. */
(function () {
  var NUM = /^[−\-+]?(?:EUR\s?|€\s?)?[\d.,\s\u202f]+(?:\s?(?:%|k|M|h|FTE|pts?|€))?$/;
  function mark(root) {
    var cells = (root.querySelectorAll ? root : document).querySelectorAll("td:not(.num):not(.l)");
    for (var i = 0; i < cells.length; i++) { var t = cells[i].textContent.trim(); if (t && /\d/.test(t) && NUM.test(t)) cells[i].classList.add("num"); }
  }
  function start() {
    mark(document);
    var pending = false;
    new MutationObserver(function () { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; mark(document); }); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
