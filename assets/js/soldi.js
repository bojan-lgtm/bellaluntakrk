(function () {
  "use strict";
  const grid = document.getElementById("idea-grid"), chips = document.getElementById("idea-chips");
  const search = document.getElementById("idea-search"), count = document.getElementById("idea-count");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let ideas = [], cats = [], active = "All";

  function render() {
    const q = (search.value || "").trim().toLowerCase();
    const list = ideas.filter((i) => (active === "All" || i.cat === active) && (!q || (i.title + " " + i.text + " " + i.precedent + " " + i.cat).toLowerCase().includes(q)));
    grid.innerHTML = list.map((i) => '<article class="idea"><span class="n">#' + String(i.num).padStart(3, "0") + '</span><b>' + esc(i.title) + '</b><small>' + esc(i.text) + '</small>' + (i.precedent ? '<small style="color:var(--sea-2)"><i>Inspired by: ' + esc(i.precedent) + '</i></small>' : '') + '<span class="cat">' + esc(i.cat) + '</span></article>').join("") || '<p>No ideas match.</p>';
    count.textContent = list.length;
  }
  function buildChips() {
    chips.innerHTML = "";
    ["All", ...cats].forEach((c) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = c; b.dataset.cat = c; b.setAttribute("aria-pressed", String(c === active)); chips.appendChild(b); });
  }
  chips.addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; active = b.dataset.cat; chips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); render(); });
  search.addEventListener("input", render);

  fetch("assets/soldi_100_ideas.json").then((r) => r.json()).then((d) => {
    (d.categories || []).forEach((c) => {
      const title = c.title || c.name || "Soldi";
      cats.push(title);
      (c.ideas || []).forEach((i) => ideas.push({ num: i.num, title: i.title, text: i.slide_text || i.detail || "", precedent: i.precedent || "", cat: title }));
    });
    ideas.sort((a, b) => a.num - b.num);
    buildChips(); render();
  }).catch(() => { grid.innerHTML = '<p>The ideas catalogue could not be loaded. <a href="assets/soldi_100_ideas.md">Open the Soldi 100-idea catalogue</a>.</p>'; });

  const deck = (window.BL_CONFIG && window.BL_CONFIG.soldiDeckUrl) || "";
  if (deck) ["deck-link", "deck-link-2"].forEach((id) => { const a = document.getElementById(id); if (a) a.href = deck; });

  // calculator
  const ids = ["c-days", "c-acts", "c-spend", "c-eco"];
  function calc() {
    const v = {}; ids.forEach((id) => { v[id] = +document.getElementById(id).value; document.getElementById(id + "-v").textContent = v[id]; });
    const acts = v["c-days"] * v["c-acts"] * 20, spend = v["c-days"] * v["c-spend"], eco = v["c-days"] * v["c-eco"] * 15;
    const heart = document.getElementById("c-heart").checked ? 25 : 0, welcome = 50;
    let total = acts + spend + eco + heart + welcome;
    if (document.getElementById("c-shoulder").checked) total *= 2;
    document.getElementById("o-soldi").textContent = Math.round(total).toLocaleString("en-US");
    document.getElementById("o-eur").textContent = "€" + (total / 100).toFixed(2);
    document.getElementById("o-tier").textContent = total >= 3000 ? "Gold" : total >= 1200 ? "Silver" : "Bronze";
    document.getElementById("o-local").textContent = Math.round(((spend + eco) / Math.max(1, acts + spend + eco + heart + welcome)) * 100) + "%";
  }
  [...ids, "c-shoulder", "c-heart"].forEach((id) => { const el = document.getElementById(id); el.addEventListener("input", calc); el.addEventListener("change", calc); });
  calc();
})();
