/* Bella Lunta Krk — shared behaviour: nav, EN/HR switch, reveal, lightbox, forms */
(function () {
  "use strict";
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const burger = document.querySelector(".burger");
  const links = document.querySelector(".nav-links");
  if (burger && links) {
    burger.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- i18n ---------- */
  const HR = {
    "nav.home": "Početna", "nav.activities": "Aktivnosti", "nav.heart": "Foto portal Srce", "nav.soldi": "Soldi", "nav.investors": "Investitori", "nav.gallery": "Vizije",
    "hero.eyebrow": "Lunta · Grad Krk · Otok Krk · Hrvatska",
    "hero.title": "Novi Haludovo za <em>sport, rekreaciju i djecu</em> — cijele godine",
    "hero.text": "Bella Lunta Krk: sportsko-ronilački i aktivni centar na obali Jadrana. Ronjenje, kajak, SUP, jedrenje, padel, biciklizam, penjanje, cjelogodišnja dječja akademija i Bella Lunta Cafe Bar.",
    "hero.cta1": "Istraži aktivnosti", "hero.cta2": "♥ Ja volim Krk „Lunta”", "hero.cta3": "Investitori",
    "stat.1": "sportova i aktivnosti", "stat.2": "godišnja doba", "stat.3": "ideja za Soldi nagrade", "stat.4": "foto-točka Srce",
    "intro.eyebrow": "Vizija", "intro.title": "Mjesto gdje otok Krk ostaje živ i izvan ljeta",
    "intro.text": "Lunta je mirna uvala i obalno područje uz Grad Krk. Naša vizija pretvara je u cjelogodišnje središte sporta, ronjenja, rekreacije i dječje igre — „Novi Haludovo” za obitelji, sportaše, ronioce i lokalnu zajednicu.",
    "intro.l1": "Sportski i ronilački centar s molom za ronioce i kućicom za brodove",
    "intro.l2": "Padel i teniski tereni, biciklističke i trail staze, penjanje",
    "intro.l3": "Cjelogodišnji zatvoreni i otvoreni dječji centar i avanturistički park",
    "intro.l4": "Bella Lunta Cafe Bar — terasa uz more za zalaske sunca",
    "intro.l5": "Foto-točka „I ♥ Krk · Lunta” i Soldi — nagradni sustav otoka",
    "intro.cap": "Koncept · glavni plan Lunte",
    "act.eyebrow": "Sport i aktivnosti", "act.title": "Sve što Lunta može ponuditi",
    "act.text": "More, kamen, borove šume i blaga klima — Lunta je idealna za aktivan odmor u svako doba godine.",
    "tab.all": "Sve", "tab.sea": "More", "tab.land": "Kopno", "tab.kids": "Djeca", "tab.relax": "Opuštanje",
    "gal.eyebrow": "Realistični koncepti", "gal.title": "Kako bi Lunta mogla izgledati",
    "gal.text": "Arhitektonski koncepti projekta — vizualizacije, ne fotografije postojećeg stanja.",
    "sea.eyebrow": "Cijele godine", "sea.title": "Četiri godišnja doba aktivnosti",
    "heart.eyebrow": "Foto portal Srce", "heart.title": "Stani u srce. Reci: Ja volim Krk „Lunta”",
    "heart.text": "Dvije fotografije — tvoj profil na društvenim mrežama i ti unutar srca — i naš tim te objavljuje na svim Bella Lunta Cafe Bar profilima, prati te i označava.",
    "heart.cta": "Otvori foto portal",
    "soldi.eyebrow": "Soldi · nagradni novčić otoka Krka", "soldi.title": "Jedan otočni novčić za posjetitelje i lokalce",
    "soldi.text": "Soldi nagrađuje održivo ponašanje, sport i lokalnu potrošnju — 100 provjerenih ideja iz cijelog svijeta.",
    "soldi.cta": "Istraži Soldi",
    "inv.eyebrow": "Investitori i Grad Krk", "inv.title": "Gradimo Novi Haludovo zajedno",
    "inv.text": "Javno-privatno partnerstvo za sport, rekreaciju i djecu — poziv investitorima, partnerima i Gradu Krku.",
    "inv.cta": "Investicijska prilika",
    "foot.about": "Sportsko-ronilački i aktivni centar Lunta, Grad Krk, otok Krk, Hrvatska.",
    "foot.explore": "Istraži", "foot.project": "Projekt", "foot.contact": "Kontakt",
    "foot.concept": "Vizualizacije su koncepti i ne prikazuju izvedeno stanje.",
    "form.sent": "Hvala! Vaš upit je zaprimljen.",
    "form.name": "Ime i prezime", "form.email": "E-mail", "form.org": "Organizacija / tvrtka", "form.country": "Država",
    "form.type": "Vrsta interesa", "form.amount": "Okvirni iznos ulaganja", "form.msg": "Poruka", "form.send": "Pošalji upit",
    "form.consent": "Slažem se da me Bella Lunta Krk kontaktira u vezi s ovim upitom.",
    "form.note": "Upiti se spremaju za tim Bella Lunta i šalju na bellaluntakrk.com kontakt."
  };
  const dicts = { hr: HR };
  const originals = new WeakMap();
  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!originals.has(el)) originals.set(el, el.innerHTML);
      const t = dicts[lang] && dicts[lang][key];
      el.innerHTML = lang === "en" || !t ? originals.get(el) : t;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const key = el.getAttribute("data-i18n-ph");
      if (!el.dataset.phOrig) el.dataset.phOrig = el.getAttribute("placeholder") || "";
      const t = dicts[lang] && dicts[lang][key];
      el.setAttribute("placeholder", lang !== "en" && t ? t : el.dataset.phOrig);
    });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    try { localStorage.setItem("bl-lang", lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent("bl:lang", { detail: { lang } }));
  }
  window.BL = window.BL || {};
  window.BL.lang = () => document.documentElement.lang === "hr" ? "hr" : "en";
  window.BL.addHR = (obj) => Object.assign(HR, obj);
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang)));
  let saved = "en";
  try { saved = new URLSearchParams(location.search).get("lang") || localStorage.getItem("bl-lang") || "en"; } catch (e) {}
  if (saved === "hr") applyLang("hr"); else applyLang("en");

  /* ---------- reveal ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll(".reveal").forEach((el) => io ? io.observe(el) : el.classList.add("in"));

  /* ---------- activity tabs ---------- */
  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => x.setAttribute("aria-selected", String(x === t)));
    const cat = t.dataset.cat;
    document.querySelectorAll(".card[data-cat]").forEach((c) => c.classList.toggle("hide", cat !== "all" && c.dataset.cat !== cat));
  }));

  /* ---------- lightbox ---------- */
  const lb = document.querySelector(".lightbox");
  if (lb) {
    const lbImg = lb.querySelector("img"), lbCap = lb.querySelector("p");
    document.querySelectorAll(".g-item").forEach((g) => {
      g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
      const open = () => { lbImg.hidden = false; lbImg.src = g.dataset.full || g.querySelector("img").src; lbImg.alt = g.querySelector("img").alt; lbCap.textContent = g.querySelector("figcaption").innerText.replace(/\n/g, " — "); lb.classList.add("open"); };
      g.addEventListener("click", open);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    const close = () => lb.classList.remove("open");
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest("button")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- toast ---------- */
  window.BL.toast = (msg) => {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 4200);
  };

  /* ---------- generic queue forms (investor inquiry) ---------- */
  document.querySelectorAll("form[data-queue]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      data.type_form = form.dataset.queue; data.submitted_at = new Date().toISOString(); data.lang = window.BL.lang();
      data.id = "inq-" + Date.now().toString(36);
      const key = "bl-queue-" + form.dataset.queue;
      try { const q = JSON.parse(localStorage.getItem(key) || "[]"); q.push(data); localStorage.setItem(key, JSON.stringify(q)); } catch (err) {}
      const endpoint = form.dataset.endpoint || (window.BL_CONFIG && window.BL_CONFIG.investorEndpoint);
      let remote = false;
      if (endpoint) { try { const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); remote = r.ok; } catch (err) {} }
      form.reset();
      const hr = window.BL.lang() === "hr";
      window.BL.toast(hr ? "Hvala! Vaš upit je zaprimljen (" + data.id + ")." : "Thank you! Your inquiry was received (" + data.id + ")." + (remote ? "" : ""));
      form.dispatchEvent(new CustomEvent("bl:submitted", { detail: data }));
    });
  });
})();
