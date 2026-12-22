/* Bella Lunta Krk — campaign pages: HR/BS/SR copy on the site's HR toggle + 100 Ways matrix */
(function () {
  "use strict";
  var nodes = [].slice.call(document.querySelectorAll("[data-hr]"));
  nodes.forEach(function (el) { el._en = el.innerHTML; });
  var phs = [].slice.call(document.querySelectorAll("[data-hr-ph]"));
  function isHr() { return document.documentElement.lang === "hr"; }
  function apply() {
    var hr = isHr();
    nodes.forEach(function (el) { el.innerHTML = hr ? el.getAttribute("data-hr") : el._en; });
    phs.forEach(function (el) { el.setAttribute("placeholder", hr ? el.getAttribute("data-hr-ph") : el.getAttribute("data-en-ph")); });
    if (window.BLWays) window.BLWays.render();
  }
  document.addEventListener("bl:lang", apply);
  apply();

  var grid = document.getElementById("ways-grid");
  if (!grid) return;
  var chips = document.getElementById("ways-chips"), search = document.getElementById("ways-search"), count = document.getElementById("ways-count");
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var items = [], active = "All";
  function render() {
    var hr = isHr();
    var q = (search && search.value || "").trim().toLowerCase();
    var list = items.filter(function (i) {
      return (active === "All" || i.category === active) && (!q || (i.title + " " + i.title_hr + " " + i.text + " " + i.text_hr + " " + i.category + " " + i.category_hr).toLowerCase().indexOf(q) >= 0);
    });
    grid.innerHTML = list.map(function (i) {
      return '<article class="idea"><span class="n">#' + String(i.num).padStart(3, "0") + '</span><b>' + esc(hr ? i.title_hr : i.title) + '</b><small>' + esc(hr ? i.text_hr : i.text) + '</small><span class="cat">' + esc(hr ? i.category_hr : i.category) + '</span></article>';
    }).join("") || '<p>' + (hr ? "Nema rezultata." : "No matches.") + '</p>';
    if (count) count.textContent = list.length + " / " + items.length + (hr ? " načina" : " ways");
    if (chips) chips.querySelectorAll(".chip").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cat === active));
      b.textContent = b.dataset.cat === "All" ? (hr ? "Sve" : "All") : (hr ? b.dataset.hr : b.dataset.cat);
    });
  }
  window.BLWays = { render: render };
  if (chips) chips.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; active = b.dataset.cat; render(); });
  if (search) search.addEventListener("input", render);
  fetch("assets/ways100.json").then(function (r) { return r.json(); }).then(function (d) {
    items = d.items || [];
    if (chips) {
      var cats = ["All"].concat((d.categories || []).map(function (c) { return c.title; }));
      chips.innerHTML = cats.map(function (c) {
        var hr = (d.categories || []).filter(function (x) { return x.title === c; })[0];
        return '<button type="button" class="chip" data-cat="' + esc(c) + '" data-hr="' + esc(hr ? hr.title_hr : "Sve") + '">' + esc(c) + '</button>';
      }).join("");
    }
    render();
  }).catch(function () { grid.innerHTML = '<p>The 100 ways list could not be loaded.</p>'; });
})();
