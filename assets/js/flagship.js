/* Bella Lunta Krk — flagship behaviour: menu, drawer, heart film */
(function () {
  "use strict";
  var d = document, $ = function (s) { return d.querySelector(s); };
  var hr = function () { return d.documentElement.lang === "hr"; };
  var header = $(".site-header"), more = $(".fl-more"), drawer = $(".fl-drawer"), burger = $(".fl-burger");

  if (more) {
    var mb = more.querySelector("button");
    var setMore = function (o) { more.classList.toggle("open", o); mb.setAttribute("aria-expanded", String(o)); };
    mb.addEventListener("click", function (e) { e.stopPropagation(); setMore(!more.classList.contains("open")); });
    d.addEventListener("click", function (e) { if (!more.contains(e.target) || e.target.closest(".fl-panel a")) setMore(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && more.classList.contains("open")) { setMore(false); mb.focus(); } });
  }
  if (burger && drawer) {
    var setDrawer = function (o) {
      drawer.classList.toggle("open", o); header.classList.toggle("menu", o);
      burger.setAttribute("aria-expanded", String(o)); d.documentElement.style.overflow = o ? "hidden" : "";
      burger.querySelector("use").setAttribute("href", "assets/img/icons.svg#" + (o ? "x" : "menu"));
    };
    burger.addEventListener("click", function () { setDrawer(!drawer.classList.contains("open")); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setDrawer(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") setDrawer(false); });
    matchMedia("(min-width:1001px)").addEventListener("change", function () { setDrawer(false); });
  }

  /* ambient film: play in view, hold still for reduced motion */
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var films = [].slice.call(d.querySelectorAll("video[data-ambient]"));
  films.forEach(function (v) {
    v.muted = true;
    if (still) { v.removeAttribute("autoplay"); v.pause(); return; }
    var go = function () { var p = v.play(); if (p) p.catch(function () {}); };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else v.pause(); }); }, { threshold: 0.05 }).observe(v); else go();
  });

  /* heart film with sound */
  var dlg;
  function film() {
    if (!dlg) {
      dlg = d.createElement("dialog"); dlg.className = "fl-dialog";
      dlg.innerHTML = '<div class="fl-dialog-bar"><span></span><button type="button"><svg class="i" aria-hidden="true"><use href="assets/img/icons.svg#x"/></svg></button></div><video controls loop playsinline preload="auto" poster="assets/heart/lunta-heart-poster.jpg"><source src="assets/heart/lunta-heart-film.mp4" type="video/mp4"></video>';
      d.body.appendChild(dlg);
      dlg.querySelector("button").addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("close", function () { dlg.querySelector("video").pause(); });
    }
    dlg.querySelector("span").textContent = hr() ? "Kameno srce Lunte, Krk" : "The Lunta Stone Heart, Krk";
    dlg.querySelector("button").setAttribute("aria-label", hr() ? "Zatvori" : "Close");
    dlg.showModal();
    var v = dlg.querySelector("video"); v.currentTime = 0; v.muted = false; v.volume = 1;
    var p = v.play(); if (p) p.catch(function () {});
  }
  d.addEventListener("click", function (e) { if (e.target.closest("[data-heart-film]")) film(); });
})();
