/* Bella Lunta Krk — Wonderland: 360° global sky-dome, underwater showcase, 100 applications */
(function () {
  "use strict";
  var isHr = function () { return document.documentElement.lang === "hr"; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- hero twinkle layer ---------- */
  (function () {
    var c = document.getElementById("wl-hero-stars"); if (!c) return;
    var ctx = c.getContext("2d"), stars = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = []; var n = Math.round(W * H / 9000); for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H * .75, r: Math.random() * 1.3 + .3, p: Math.random() * 6.28, s: .6 + Math.random() * 1.6 }); }
    function frame(t) { ctx.clearRect(0, 0, W, H); for (var i = 0; i < stars.length; i++) { var s = stars[i]; var a = reduce ? .7 : .35 + .55 * (0.5 + 0.5 * Math.sin(t / 1000 * s.s + s.p)); ctx.globalAlpha = a; ctx.fillStyle = i % 7 === 0 ? "#ffe9b0" : "#ffffff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; if (!reduce) requestAnimationFrame(frame); }
    size(); window.addEventListener("resize", size); requestAnimationFrame(frame);
  })();

  /* ---------- 360° global sky-dome ---------- */
  (function () {
    var canvas = document.getElementById("wl-dome"); if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var SKIES = [
      { id: "krk", icon: "🌊", name: "Krk Adriatic", name_hr: "Krk, Jadran", sub: "Northern Milky Way & Summer Triangle", sub_hr: "Sjeverna Mliječna staza i Ljetni trokut", lat: 45.0, lon: 14.6, hemi: "N", seed: 11,
        mw: { ang: -0.55, off: 0.02, w: 0.17, core: 0.15, tint: [170, 190, 255] }, glow: ["#0b2344", "#04101f"], sig: "summer" },
      { id: "atacama", icon: "🏜", name: "Atacama Desert, Chile", name_hr: "Pustinja Atacama, Čile", sub: "Southern Milky Way core & Magellanic Clouds", sub_hr: "Jezgra južne Mliječne staze i Magellanovi oblaci", lat: -23.0, lon: -67.8, hemi: "S", seed: 23,
        mw: { ang: 0.35, off: -0.05, w: 0.22, core: 1.0, tint: [255, 215, 180] }, glow: ["#1a1a3a", "#05091a"], sig: "clouds" },
      { id: "maunakea", icon: "🌋", name: "Mauna Kea, Hawaii", name_hr: "Mauna Kea, Havaji", sub: "Equatorial zenith · Orion & Taurus", sub_hr: "Ekvatorski zenit · Orion i Bik", lat: 19.8, lon: -155.5, hemi: "N", seed: 37,
        mw: { ang: 1.25, off: 0.28, w: 0.13, core: 0.25, tint: [190, 200, 255] }, glow: ["#0a2140", "#030c1a"], sig: "orion" },
      { id: "namibrand", icon: "🌌", name: "NamibRand Dark Sky, Namibia", name_hr: "Tamno nebo NamibRand, Namibija", sub: "Southern Cross & Carina Nebula", sub_hr: "Južni križ i maglica Carina", lat: -25.0, lon: 16.0, hemi: "S", seed: 41,
        mw: { ang: -0.25, off: 0.1, w: 0.2, core: 0.75, tint: [255, 225, 200] }, glow: ["#14183a", "#040817"], sig: "crux" },
      { id: "madagascar", icon: "🌴", name: "Madagascar Highlands", name_hr: "Madagaskarsko gorje", sub: "Indian Ocean southern sky", sub_hr: "Južno nebo Indijskog oceana", lat: -18.9, lon: 47.5, hemi: "S", seed: 59,
        mw: { ang: 0.75, off: -0.02, w: 0.19, core: 0.6, tint: [230, 220, 255] }, glow: ["#0d1d3d", "#040a1c"], sig: "crux2" },
      { id: "reykjavik", icon: "❄", name: "Reykjavík / Arctic Circle", name_hr: "Reykjavík / Arktički krug", sub: "Aurora borealis & polar constellations", sub_hr: "Polarna svjetlost i polarna zviježđa", lat: 64.1, lon: -21.9, hemi: "N", seed: 71,
        mw: { ang: -1.1, off: 0.0, w: 0.14, core: 0.1, tint: [180, 200, 255] }, glow: ["#06243a", "#020a14"], sig: "aurora" }
    ];
    function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    var cur = 0, prev = -1, fade = 1, lines = false, W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), rot = 0, visible = true, mx = 0, my = 0, tx = 0, ty = 0;
    var cache = {};
    function build(sky) {
      if (cache[sky.id]) return cache[sky.id];
      var rnd = mulberry(sky.seed), stars = [];
      for (var i = 0; i < 2600; i++) {
        var a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
        var x = Math.cos(a) * r, y = Math.sin(a) * r;
        // milky way density boost
        var mw = sky.mw, d = Math.abs(-Math.sin(mw.ang) * x + Math.cos(mw.ang) * y - mw.off);
        var inBand = Math.exp(-(d * d) / (2 * mw.w * mw.w));
        if (rnd() > 0.35 + 0.65 * inBand && rnd() > 0.5) continue;
        var mag = Math.pow(rnd(), 3.2);
        stars.push({ x: x, y: y, r: 0.35 + mag * 2.1, b: 0.35 + mag * 0.65, p: rnd() * 6.283, s: 0.5 + rnd() * 2.2, c: rnd() });
      }
      // signature constellations (stylised, relative positions)
      var cons = [];
      if (sky.sig === "summer") cons.push({ n: "Summer Triangle", n_hr: "Ljetni trokut", pts: [[-0.32, -0.36], [0.02, -0.2], [-0.12, 0.08]], e: [[0, 1], [1, 2], [2, 0]], labels: ["Vega", "Deneb", "Altair"] });
      if (sky.sig === "summer") cons.push({ n: "Big Dipper", n_hr: "Velika kola", pts: [[0.3, -0.45], [0.42, -0.4], [0.5, -0.3], [0.46, -0.2], [0.56, -0.14], [0.62, -0.22], [0.58, -0.32]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [6, 3]] });
      if (sky.sig === "clouds") cons.push({ n: "Crux", n_hr: "Južni križ", pts: [[-0.5, 0.28], [-0.47, 0.5], [-0.56, 0.38], [-0.4, 0.4]], e: [[0, 1], [2, 3]] });
      if (sky.sig === "orion") cons.push({ n: "Orion", n_hr: "Orion", pts: [[-0.2, -0.3], [-0.02, -0.26], [-0.14, -0.08], [-0.1, -0.05], [-0.06, -0.02], [-0.18, 0.2], [0.02, 0.24]], e: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6], [0, 1]] });
      if (sky.sig === "orion") cons.push({ n: "Taurus · Pleiades", n_hr: "Bik · Plejade", pts: [[0.3, -0.42], [0.36, -0.36], [0.33, -0.3], [0.4, -0.4], [0.27, -0.34], [0.44, -0.1], [0.52, 0.02]], e: [[5, 6]] });
      if (sky.sig === "crux" || sky.sig === "crux2") { var ox = sky.sig === "crux" ? -0.18 : 0.22; cons.push({ n: "Southern Cross", n_hr: "Južni križ", pts: [[ox, -0.42], [ox + 0.05, -0.1], [ox - 0.12, -0.28], [ox + 0.13, -0.24], [ox + 0.09, -0.17]], e: [[0, 1], [2, 3]] }); }
      if (sky.sig === "crux") cons.push({ n: "Carina", n_hr: "Kobilica", pts: [[0.22, 0.05], [0.3, 0.12], [0.38, 0.06], [0.34, 0.2]], e: [[0, 1], [1, 2], [1, 3]] });
      if (sky.sig === "aurora") cons.push({ n: "Polaris & Ursa Minor", n_hr: "Sjevernjača i Mali medvjed", pts: [[0.0, -0.12], [0.08, -0.2], [0.14, -0.3], [0.22, -0.36], [0.3, -0.3], [0.26, -0.22], [0.17, -0.24]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2]] });
      // make constellation stars bright
      cons.forEach(function (c) { c.pts.forEach(function (p) { stars.push({ x: p[0], y: p[1], r: 2.6, b: 1, p: rnd() * 6.28, s: 1.2, c: 0.2, sig: true }); }); });
      cache[sky.id] = { stars: stars, cons: cons, clouds: [[rnd() * .3 - .1, rnd() * .2]], rnd: rnd };
      return cache[sky.id];
    }
    function size() { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    function fmt(v, pos, neg) { var a = Math.abs(v); return a.toFixed(1) + "°" + (v >= 0 ? pos : neg); }

    function drawSky(sky, alpha, t, par) {
      var data = build(sky), R = Math.min(W, H) * 0.47, cx = W / 2 + par.x, cy = H / 2 + par.y - H * 0.02;
      ctx.save(); ctx.globalAlpha = alpha;
      // dome background
      var g = ctx.createRadialGradient(cx, cy, R * 0.05, cx, cy, R * 1.05);
      g.addColorStop(0, sky.glow[0]); g.addColorStop(1, sky.glow[1]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.clip();
      var rotA = rot + (sky.seed % 7) * 0.4, cs = Math.cos(rotA), sn = Math.sin(rotA);
      var P = function (x, y) { return [cx + (x * cs - y * sn) * R, cy + (x * sn + y * cs) * R]; };
      // milky way band
      var mw = sky.mw;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rotA + mw.ang); ctx.translate(0, mw.off * R);
      for (var k = 3; k >= 1; k--) {
        var grd = ctx.createLinearGradient(0, -mw.w * R * k, 0, mw.w * R * k);
        var tn = mw.tint;
        grd.addColorStop(0, "rgba(" + tn[0] + "," + tn[1] + "," + tn[2] + ",0)");
        grd.addColorStop(0.5, "rgba(" + tn[0] + "," + tn[1] + "," + tn[2] + "," + (0.07 * k / 1.5 + 0.03) + ")");
        grd.addColorStop(1, "rgba(" + tn[0] + "," + tn[1] + "," + tn[2] + ",0)");
        ctx.fillStyle = grd; ctx.fillRect(-R * 1.2, -mw.w * R * k * 1.4, R * 2.4, mw.w * R * k * 2.8);
      }
      if (mw.core > 0.3) { // bright galactic core bulge
        var bx = R * 0.05, br = R * (0.22 + 0.15 * mw.core);
        var bg = ctx.createRadialGradient(bx, 0, 0, bx, 0, br);
        bg.addColorStop(0, "rgba(255,232,190," + (0.42 * mw.core) + ")"); bg.addColorStop(0.45, "rgba(230,190,150," + (0.18 * mw.core) + ")"); bg.addColorStop(1, "rgba(200,170,150,0)");
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, 0, br, 0, 6.283); ctx.fill();
        // dust lane
        ctx.fillStyle = "rgba(5,6,14," + (0.35 * mw.core) + ")"; ctx.beginPath(); ctx.ellipse(bx + R * .02, R * .015, R * .3, R * .025, 0.05, 0, 6.283); ctx.fill();
      }
      ctx.restore();
      if (sky.sig === "clouds") { // Magellanic clouds
        [[-0.42, -0.18, 0.13, 0.3], [0.5, 0.3, 0.07, 0.22]].forEach(function (m) { var p = P(m[0], m[1]); var cg = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], m[2] * R); cg.addColorStop(0, "rgba(220,230,255," + m[3] + ")"); cg.addColorStop(1, "rgba(220,230,255,0)"); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(p[0], p[1], m[2] * R, 0, 6.283); ctx.fill(); });
      }
      if (sky.sig === "crux") { var pn = P(0.3, 0.12); var ng = ctx.createRadialGradient(pn[0], pn[1], 0, pn[0], pn[1], R * .12); ng.addColorStop(0, "rgba(255,150,170,.35)"); ng.addColorStop(.5, "rgba(150,170,255,.18)"); ng.addColorStop(1, "rgba(150,170,255,0)"); ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(pn[0], pn[1], R * .12, 0, 6.283); ctx.fill(); }
      if (sky.sig === "orion") { var po = P(-0.1, 0.0); var og = ctx.createRadialGradient(po[0], po[1], 0, po[0], po[1], R * .1); og.addColorStop(0, "rgba(255,160,190,.3)"); og.addColorStop(1, "rgba(160,140,255,0)"); ctx.fillStyle = og; ctx.beginPath(); ctx.arc(po[0], po[1], R * .1, 0, 6.283); ctx.fill(); }
      if (sky.sig === "aurora") { // aurora curtains
        ctx.globalCompositeOperation = "lighter";
        for (var b = 0; b < 3; b++) {
          ctx.beginPath();
          var base = cy - R * (0.15 + b * 0.12);
          for (var x = -R; x <= R; x += 6) { var yy = base + Math.sin(x / R * 3.2 + t / 1400 + b) * R * 0.08 + Math.sin(x / R * 7 + t / 900) * R * 0.02; if (x === -R) ctx.moveTo(cx + x, yy); else ctx.lineTo(cx + x, yy); }
          for (var x2 = R; x2 >= -R; x2 -= 6) { var y2 = base + R * (0.28 + b * 0.05) + Math.sin(x2 / R * 3.2 + t / 1400 + b) * R * 0.08; ctx.lineTo(cx + x2, y2); }
          ctx.closePath();
          var ag = ctx.createLinearGradient(0, base - R * .05, 0, base + R * .35);
          ag.addColorStop(0, "rgba(120,90,255," + (0.10 + b * 0.03) + ")"); ag.addColorStop(0.35, "rgba(60,255,170," + (0.30 - b * 0.06) + ")"); ag.addColorStop(1, "rgba(40,220,140,0)");
          ctx.fillStyle = ag; ctx.fill();
          // rays
          ctx.strokeStyle = "rgba(140,255,200,.07)"; ctx.lineWidth = 1.5;
          for (var rx = -R; rx < R; rx += 9) { var ry = base + Math.sin(rx / R * 3.2 + t / 1400 + b) * R * 0.08; ctx.beginPath(); ctx.moveTo(cx + rx, ry); ctx.lineTo(cx + rx + Math.sin(t / 2000 + rx) * 3, ry + R * 0.26); ctx.stroke(); }
        }
        ctx.globalCompositeOperation = "source-over";
      }
      // stars
      var ts = t / 1000;
      for (var i = 0; i < data.stars.length; i++) {
        var s = data.stars[i]; var p = P(s.x, s.y);
        var tw = reduce ? 0.85 : 0.6 + 0.4 * Math.sin(ts * s.s + s.p);
        ctx.globalAlpha = alpha * s.b * tw;
        ctx.fillStyle = s.c > 0.9 ? "#ffd9a8" : s.c < 0.12 ? "#bcd4ff" : "#ffffff";
        ctx.beginPath(); ctx.arc(p[0], p[1], s.r * (R / 330 + 0.35), 0, 6.283); ctx.fill();
        if (s.r > 2.1) { ctx.globalAlpha = alpha * 0.18 * tw; ctx.beginPath(); ctx.arc(p[0], p[1], s.r * 3.2, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = alpha;
      // constellation lines
      var la = lines ? 1 : 0;
      if (la) {
        data.cons.forEach(function (c) {
          ctx.strokeStyle = "rgba(241,210,138,.75)"; ctx.lineWidth = 1.1; ctx.setLineDash([]);
          c.e.forEach(function (e) { var a = P(c.pts[e[0]][0], c.pts[e[0]][1]), b2 = P(c.pts[e[1]][0], c.pts[e[1]][1]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke(); });
          c.pts.forEach(function (q) { var a = P(q[0], q[1]); ctx.strokeStyle = "rgba(241,210,138,.5)"; ctx.beginPath(); ctx.arc(a[0], a[1], 5.5, 0, 6.283); ctx.stroke(); });
          var lp = P(c.pts[0][0], c.pts[0][1]); ctx.fillStyle = "rgba(241,210,138,.95)"; ctx.font = "italic " + Math.max(12, R * 0.045) + "px 'Cormorant Garamond', serif"; ctx.fillText(isHr() ? c.n_hr : c.n, lp[0] + 10, lp[1] - 10);
        });
      }
      // projection grid (subtle dome meridians)
      ctx.strokeStyle = "rgba(160,210,255,.06)"; ctx.lineWidth = 1;
      for (var m = 1; m < 4; m++) { ctx.beginPath(); ctx.ellipse(cx, cy, R, R * m / 4, 0, 0, 6.283); ctx.stroke(); }
      for (var m2 = 0; m2 < 6; m2++) { ctx.beginPath(); ctx.ellipse(cx, cy, R * Math.abs(Math.cos(m2 * Math.PI / 6)) + 0.5, R, 0, 0, 6.283); ctx.stroke(); }
      // horizon glow inside dome
      var hg = ctx.createLinearGradient(0, cy + R * .45, 0, cy + R); hg.addColorStop(0, "rgba(40,90,140,0)"); hg.addColorStop(1, "rgba(60,120,170,.22)"); ctx.fillStyle = hg; ctx.fillRect(cx - R, cy + R * .45, R * 2, R * .55);
      ctx.restore();
      // dome rim
      ctx.strokeStyle = "rgba(241,210,138,.28)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = "rgba(120,190,255,.10)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, 6.283); ctx.stroke();
      ctx.restore();
      return { cx: cx, cy: cy, R: R };
    }

    function forest(geo) {
      // forest canopy silhouette + lantern pathway around the dome
      var cx = geo.cx, cy = geo.cy, R = geo.R;
      ctx.save();
      var fg = ctx.createLinearGradient(0, H * .55, 0, H); fg.addColorStop(0, "rgba(2,6,10,0)"); fg.addColorStop(.35, "rgba(2,6,10,.75)"); fg.addColorStop(1, "#010306");
      ctx.fillStyle = fg; ctx.fillRect(0, H * .55, W, H * .45);
      function tree(x, base, hgt, wdt, col) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, base - hgt);
        var layers = 5; for (var l = 0; l < layers; l++) { var yy = base - hgt + (l + 1) * hgt / layers; var ww = wdt * (l + 1) / layers; ctx.lineTo(x + ww * .75, yy - hgt / layers * .35); ctx.lineTo(x + ww, yy); }
        ctx.lineTo(x - wdt, base); for (var l2 = layers - 1; l2 >= 0; l2--) { var yy2 = base - hgt + (l2 + 1) * hgt / layers; var ww2 = wdt * (l2 + 1) / layers; ctx.lineTo(x - ww2, yy2); ctx.lineTo(x - ww2 * .75, yy2 - hgt / layers * .35); }
        ctx.closePath(); ctx.fill();
      }
      function oak(x, base, hgt, wdt, col) { ctx.fillStyle = col; ctx.fillRect(x - wdt * .06, base - hgt * .45, wdt * .12, hgt * .45); for (var i = 0; i < 7; i++) { var a = i / 7 * 6.283; ctx.beginPath(); ctx.arc(x + Math.cos(a) * wdt * .38, base - hgt * .68 + Math.sin(a) * hgt * .2, wdt * .34, 0, 6.283); ctx.fill(); } }
      var sc = Math.max(.6, W / 1100);
      // side canopy framing
      oak(-10 * sc, H + 10, H * .95, W * .2, "#02070a");
      oak(W + 10 * sc, H + 10, H * .9, W * .19, "#02070a");
      var rnd = mulberry(5);
      for (var i = 0; i < 16; i++) { var x = (i / 15) * W; if (x > W * .22 && x < W * .78) continue; tree(x + (rnd() - .5) * 30, H + 5, H * (.35 + rnd() * .35), 26 * sc + rnd() * 20, "#020609"); }
      for (var j = 0; j < 9; j++) { var x2 = W * .1 + j * W * .1; tree(x2, H + 8, H * (.14 + (j % 3) * .05), 18 * sc, "#010406"); }
      // bottom ground line with lanterns
      ctx.fillStyle = "#010306"; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * .93); ctx.quadraticCurveTo(W * .5, H * .86, W, H * .93); ctx.lineTo(W, H); ctx.fill();
      for (var l = 0; l < 11; l++) { var lx = W * (.06 + l * .088), ly = H * (.945 - Math.sin(l / 10 * Math.PI) * .035); var lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 16 * sc); lg.addColorStop(0, "rgba(255,200,110,.95)"); lg.addColorStop(.25, "rgba(255,170,70,.45)"); lg.addColorStop(1, "rgba(255,150,50,0)"); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 16 * sc, 0, 6.283); ctx.fill(); }
      // a few stargazers silhouettes on blankets
      ctx.fillStyle = "#000"; [[.42, .93], [.47, .945], [.55, .94]].forEach(function (p) { var x = W * p[0], y = H * p[1]; ctx.beginPath(); ctx.ellipse(x, y, 16 * sc, 4 * sc, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(x - 12 * sc, y - 4 * sc, 3.5 * sc, 0, 6.283); ctx.fill(); });
      ctx.restore();
    }

    var last = 0;
    function frame(t) {
      if (!visible) { requestAnimationFrame(frame); return; }
      var dt = Math.min(50, t - last); last = t;
      if (!reduce) rot += dt * 0.000012;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#02060d"; ctx.fillRect(0, 0, W, H);
      var geo;
      if (prev >= 0 && fade < 1) { fade = Math.min(1, fade + dt / 1100); drawSky(SKIES[prev], 1, t, { x: mx, y: my }); geo = drawSky(SKIES[cur], fade, t, { x: mx, y: my }); if (fade >= 1) prev = -1; }
      else geo = drawSky(SKIES[cur], 1, t, { x: mx, y: my });
      forest(geo);
      requestAnimationFrame(frame);
    }
    function readout() {
      var s = SKIES[cur], hr = isHr();
      var nm = document.getElementById("wl-ro-name"), co = document.getElementById("wl-ro-coord"), bd = document.getElementById("wl-dome-sky");
      if (nm) nm.textContent = hr ? s.name_hr : s.name;
      if (co) co.textContent = fmt(s.lat, "N", "S") + ", " + fmt(s.lon, "E", "W") + " · " + (s.hemi === "N" ? (hr ? "Sjeverna polutka" : "Northern hemisphere") : (hr ? "Južna polutka" : "Southern hemisphere")) + " · " + (hr ? s.sub_hr : s.sub);
      if (bd) bd.textContent = hr ? s.name_hr : s.name;
      document.querySelectorAll(".wl-sky").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.i === cur)); });
    }
    function select(i) { if (i === cur) return; prev = cur; cur = i; fade = 0; readout(); }
    var panel = document.getElementById("wl-skies");
    if (panel) {
      panel.innerHTML = SKIES.map(function (s, i) { return '<button type="button" class="wl-sky" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><span class="g" aria-hidden="true">' + s.icon + '</span><span><b data-n>' + esc(s.name) + '</b><small data-s>' + esc(s.sub) + '</small></span><span class="hemi">' + s.hemi + '</span></button>'; }).join("");
      panel.addEventListener("click", function (e) { var b = e.target.closest(".wl-sky"); if (b) select(+b.dataset.i); });
    }
    function relabel() { var hr = isHr(); panel && panel.querySelectorAll(".wl-sky").forEach(function (b) { var s = SKIES[+b.dataset.i]; b.querySelector("[data-n]").textContent = hr ? s.name_hr : s.name; b.querySelector("[data-s]").textContent = hr ? s.sub_hr : s.sub; }); var tg = document.getElementById("wl-lines"); if (tg) tg.textContent = lines ? (hr ? "Sakrij linije zviježđa" : "Hide constellation lines") : (hr ? "Prikaži linije zviježđa" : "Show constellation lines"); readout(); }
    var tg = document.getElementById("wl-lines");
    if (tg) tg.addEventListener("click", function () { lines = !lines; tg.setAttribute("aria-pressed", String(lines)); relabel(); });
    canvas.addEventListener("click", function () { select((cur + 1) % SKIES.length); });
    canvas.addEventListener("pointermove", function (e) { var r = canvas.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * -18; ty = ((e.clientY - r.top) / r.height - .5) * -12; });
    canvas.addEventListener("pointerleave", function () { tx = 0; ty = 0; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
    window.addEventListener("resize", size);
    document.addEventListener("bl:lang", relabel);
    size(); relabel(); requestAnimationFrame(frame);
    window.WLDome = { skies: SKIES, select: select };
  })();

  /* ---------- underwater & night events showcase ---------- */
  (function () {
    var tabs = document.getElementById("wl-tabs"); if (!tabs) return;
    var SHOW = [
      { img: "underwater-world-observatory", ic: "🔭", t: "Underwater Observatory", t_hr: "Podvodna zvjezdarnica", d: "A glass viewing lounge beneath the Adriatic surface — watch reef life by day and glowing nocturnal creatures by night, dry and comfortable.", d_hr: "Stakleni salon za promatranje ispod površine Jadrana — promatraj život grebena danju i svjetleća noćna bića noću, na suhom i udobno.", f: ["Panoramic glass gallery facing the reef", "Live camera feeds to the research hub", "Guided marine-biology talks"], f_hr: ["Panoramska staklena galerija prema grebenu", "Prijenosi kamera uživo u istraživački centar", "Vođena predavanja iz morske biologije"] },
      { img: "bioluminescent-night-swim", ic: "✨", t: "Illuminated Night Reef & Freediving", t_hr: "Osvijetljeni noćni greben i ronjenje na dah", d: "Low-impact night lighting reveals the reef after dark, while guided freedives and bioluminescent swims turn the bay into a sea of blue stars.", d_hr: "Nježna noćna rasvjeta otkriva greben nakon mraka, dok vođeni uroni na dah i kupanje u bioluminiscenciji pretvaraju uvalu u more plavih zvijezda.", f: ["Certified night freediving sessions", "Bioluminescent kayak & swim tours", "Marine-safe red and blue lighting"], f_hr: ["Licencirane noćne sesije ronjenja na dah", "Kajak i kupanje u bioluminiscenciji", "Crvena i plava rasvjeta sigurna za more"] },
      { img: "star-projection-forest-path", ic: "🎶", t: "Underwater Acoustic & Projection Art", t_hr: "Podvodna akustična i projekcijska umjetnost", d: "Hydrophone recordings of the sea become spatial soundscapes, paired with gentle light projections on water and forest for evening art experiences.", d_hr: "Snimke mora hidrofonima postaju prostorni zvučni krajolici, uz nježne svjetlosne projekcije na vodi i u šumi za večernje umjetničke doživljaje.", f: ["Immersive listening sessions", "Artist residencies in light & sound", "Forest constellation light paths"], f_hr: ["Uronjive sesije slušanja", "Umjetničke rezidencije svjetla i zvuka", "Šumske svjetlosne staze zviježđa"] },
      { img: "open-science-research-hub", ic: "🤖", t: "Marine Robotics & ROV Exploration", t_hr: "Morska robotika i istraživanje ROV-om", d: "Pilot small underwater robots from shore, follow live ROV dives on the research wall and help map habitats and water quality as citizen scientists.", d_hr: "Upravljaj malim podvodnim robotima s obale, prati zarone ROV-a uživo na istraživačkom zidu i kao građanski znanstvenik pomozi kartirati staništa i kvalitetu vode.", f: ["Shore-piloted ROV dives", "Open habitat & water-quality data", "Youth robotics workshops"], f_hr: ["Zaroni ROV-om upravljani s obale", "Otvoreni podaci o staništima i kvaliteti vode", "Radionice robotike za mlade"] },
      { img: "hydrotherapy-wellness-pavilion", ic: "♨", t: "Hydrotherapy & Thalassotherapy", t_hr: "Hidroterapija i talasoterapija", d: "Year-round thermal seawater pools and thalasso circuits in a pine-forest pavilion with a glass ceiling open to the stars.", d_hr: "Cjelogodišnji termalni bazeni s morskom vodom i talasoterapijski krugovi u paviljonu u borovoj šumi sa staklenim stropom otvorenim prema zvijezdama.", f: ["Thermal seawater pools", "Starlit evening soaking", "Recovery for athletes & divers"], f_hr: ["Termalni bazeni s morskom vodom", "Večernje kupanje pod zvijezdama", "Oporavak za sportaše i ronioce"] },
      { img: "night-events-amphitheater", ic: "🎼", t: "Forest Sky-Dome Concerts & Retreats", t_hr: "Koncerti i retreati u šumskoj kupoli neba", d: "Symphonies, science-film nights and wellness retreats in the forest and sea-cliff amphitheater, beneath constellations projected from all sides of the world.", d_hr: "Simfonije, večeri znanstvenog filma i wellness retreati u amfiteatru u šumi i na morskoj litici, pod zviježđima projiciranima sa svih strana svijeta.", f: ["Symphony under the constellations", "Science-film premieres", "Researcher & wellness retreats"], f_hr: ["Simfonija pod zviježđima", "Premijere znanstvenih filmova", "Retreati za istraživače i wellness"] }
    ];
    var active = 0, timer = null, paused = false;
    var imgs = document.getElementById("wl-show-imgs"), body = document.getElementById("wl-show-body");
    imgs.innerHTML = SHOW.map(function (s, i) { return '<img src="assets/wonderland/' + s.img + '.webp" srcset="assets/wonderland/' + s.img + '-960.webp 960w, assets/wonderland/' + s.img + '.webp 1280w" sizes="(max-width:900px) 100vw, 55vw" alt="" loading="lazy" decoding="async" data-i="' + i + '">'; }).join("");
    tabs.innerHTML = SHOW.map(function (s, i) { return '<button type="button" class="wl-tab" role="tab" data-i="' + i + '" aria-selected="' + (i === 0) + '"></button>'; }).join("");
    function render() {
      var hr = isHr(), s = SHOW[active];
      tabs.querySelectorAll(".wl-tab").forEach(function (b, i) { b.textContent = hr ? SHOW[i].t_hr : SHOW[i].t; b.setAttribute("aria-selected", String(i === active)); });
      imgs.querySelectorAll("img").forEach(function (im, i) { im.classList.toggle("on", i === active); im.alt = hr ? SHOW[i].t_hr : SHOW[i].t; });
      var fl = hr ? s.f_hr : s.f;
      body.innerHTML = '<span class="ic" aria-hidden="true">' + s.ic + '</span><span class="wl-eyebrow">' + (hr ? "Podvodni svijet i noćna događanja" : "Underwater world & night events") + ' · 0' + (active + 1) + ' / 06</span><h3>' + esc(hr ? s.t_hr : s.t) + '</h3><p>' + esc(hr ? s.d_hr : s.d) + '</p><ul class="wl-feat">' + fl.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    }
    tabs.addEventListener("click", function (e) { var b = e.target.closest(".wl-tab"); if (b) { active = +b.dataset.i; paused = true; render(); } });
    if (!reduce) timer = setInterval(function () { if (!paused && !document.hidden) { active = (active + 1) % SHOW.length; render(); } }, 7000);
    document.addEventListener("bl:lang", render);
    render();
  })();

  /* ---------- 100 applications explorer ---------- */
  (function () {
    var grid = document.getElementById("wl-apps"); if (!grid) return;
    var pills = document.getElementById("wl-pills"), search = document.getElementById("wl-search"), count = document.getElementById("wl-count");
    var COLORS = { astro: "#f1d28a", marine: "#5fe3e0", health: "#8fe3c0", wellness: "#c9b6ff", energy: "#ffd166", ai: "#8fd3ff", events: "#ff9fb2" };
    var data = null, active = "all", shown = 24;
    var more = document.getElementById("wl-more");
    function render() {
      if (!data) return;
      var hr = isHr(), q = (search.value || "").trim().toLowerCase();
      pills.innerHTML = '<button type="button" class="wl-pill" data-p="all" aria-pressed="' + (active === "all") + '">' + (hr ? "Sve" : "All") + '<small>' + data.items.length + '</small></button>' + data.pillars.map(function (p) { return '<button type="button" class="wl-pill" data-p="' + p.id + '" aria-pressed="' + (active === p.id) + '" style="--pc:' + COLORS[p.id] + '">' + esc(hr ? p.name_hr : p.name) + '<small>' + p.count + '</small></button>'; }).join("");
      search.placeholder = hr ? "Pretraži 100 primjena… (npr. teleskop, greben, san)" : "Search 100 applications… (e.g. telescope, reef, sleep)";
      var list = data.items.filter(function (i) { if (active !== "all" && i.pillar !== active) return false; if (!q) return true; return (i.title + " " + i.title_hr + " " + i.benefit + " " + i.benefit_hr + " " + i.tech + " " + i.category + " " + i.category_hr).toLowerCase().indexOf(q) >= 0; });
      count.textContent = hr ? ("Prikazano " + Math.min(shown, list.length) + " od " + list.length + " primjena") : ("Showing " + Math.min(shown, list.length) + " of " + list.length + " applications");
      grid.innerHTML = list.length ? list.slice(0, shown).map(function (i) { return '<article class="wl-app" style="--pc:' + COLORS[i.pillar] + '"><span class="num">#' + String(i.id).padStart(3, "0") + '</span><h3>' + esc(hr ? i.title_hr : i.title) + '</h3><p>' + esc(hr ? i.benefit_hr : i.benefit) + '</p><div class="meta"><span class="cat">' + esc(hr ? i.category_hr : i.category) + '</span><span>⚙ ' + esc(i.tech) + '</span></div></article>'; }).join("") : '<div class="wl-empty">' + (hr ? "Nema rezultata — pokušaj drugi pojam." : "No results — try another term.") + "</div>";
      more.hidden = list.length <= shown;
      more.textContent = hr ? "Prikaži sve (" + list.length + ")" : "Show all (" + list.length + ")";
    }
    pills.addEventListener("click", function (e) { var b = e.target.closest(".wl-pill"); if (b) { active = b.dataset.p; shown = active === "all" ? 24 : 100; render(); } });
    search.addEventListener("input", function () { shown = 100; render(); });
    more.addEventListener("click", function () { shown = 100; render(); });
    document.addEventListener("bl:lang", render);
    fetch("assets/wonderland/applications100.json").then(function (r) { return r.json(); }).then(function (j) { data = j; window.WLApps = j; render(); }).catch(function () { grid.innerHTML = '<div class="wl-empty">—</div>'; });
  })();
})();
