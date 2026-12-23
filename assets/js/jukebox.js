/* Bella Lunta Krk: Ex-Yu jukebox (YouTube IFrame Player API) and visitor song suggestions */
(function () {
  "use strict";
  if (window.BLJukebox) return;
  var API = "https://api.bellaluntakrk.com/api/songs";
  var OD = "Oliver Dragojević";
  /* ids: first is the main video, the rest are stand-ins if YouTube refuses it */
  var T = [
    ["Dalmatinac sam", "Mladen Grdović i Torcida", "3LzYRnl2BWo"],
    ["Lipa si, lipa", "Goran Karan", "VmZx9CRwvXg VekmgPSpVXY"],
    ["Nije u šoldima sve", "Mladen Grdović i Bepo Matešić", "qo_i5MfJoUc AcsmFkOXD6c"],
    ["Jugoslovenka", "Lepa Brena", "gsKn5KX6XnU ePuoO0Ytuzw"],
    ["U meni jesen je", "Halid Bešlić", "I0plIN0THw4 mfUj9QDqB9I"],
    ["Prvi poljubac", "Halid Bešlić", "yQ2SU52EzaM O5NqhFyvHr0"],
    ["Miljacka", "Halid Bešlić", "vLsmPGuxHHg IR_sv4Id_IE"],
    ["Stanica Podlugovi", "Zdravko Čolić", "9r4ZmUzrYTw fyFWyiGzzfA"],
    ["Croatio, iz duše te ljubim", "Tomislav Bralić i klapa Intrade", "yy2DGK1f_G4 vtgdXI0den0"],
    ["Ribari", "Vinko Coce", "4SETIuCk6Fo lAnp7oA20n8"],
    ["Imala je lijepu rupicu na bradi", OD, "bLv2tpuexaI 4CRAKyaMs0I"],
    ["Cesarica", OD, "4lWgvFQX2MM Venqu0OY8aY"],
    ["Galeb i ja", OD, "0wGy9UYelqY WOGPLc8EKgY"],
    ["Skalinada", OD, "5Bp5MsAIxyo CdsOXHXlMpg"],
    ["Oprosti mi, pape", OD, "qE1w16rVkRw PCF0CDg8P9g"],
    ["Vjeruj u ljubav", OD, "LJtN5DK_liA r1d1tBR8uMM"],
    ["Moj lipi anđele", OD, "zFySIOXijCQ yGo5PzB446k"],
    ["Trag u beskraju", OD, "a1ntcOHewkg -7eDxaX9Q5E"],
    ["Kad mi dođeš ti", OD, "6wXybwOYVMc IaI44J-Hrgg"],
    ["Bez tebe", OD, "KiNo0ey-wtw _FAhRyEvPuU"],
    ["Vela Luka", OD, "1jA_XWKNWdE x4eVTr0FxKM"],
    ["Zadnji put", "Josip Broz Tito", "l8ps5BjQjjI Q7Txj43GmYA zdkWW9MHneY"]
  ].map(function (t) { return { title: t[0], artist: t[1], ids: t[2].split(" ") }; });
  var LAST = T.length - 1;
  var GROUPS = [
    { at: 0, hr: "Ex-Yu klasici", en: "Ex-Yu classics" },
    { at: 11, hr: "Oliver Dragojević Top 10", en: "Oliver Dragojević Top 10" },
    { at: LAST, hr: "Finale", en: "Finale", sub: { hr: "Za one koji ostanu do kraja", en: "For those who stay to the end" } }
  ];
  var TXT = {
    name: ["Ex-Yu džuboks", "Ex-Yu jukebox"], ready: ["Pusti glazbu", "Press play"], cont: ["Nastavi slušati", "Keep listening"],
    play: ["Pusti", "Play"], pause: ["Pauza", "Pause"], prev: ["Prethodna", "Previous"], next: ["Sljedeća", "Next"],
    mute: ["Isključi zvuk", "Mute"], unmute: ["Uključi zvuk", "Unmute"], vol: ["Glasnoća", "Volume"], seek: ["Položaj u pjesmi", "Position in song"],
    open: ["Otvori popis pjesama", "Open the playlist"], close: ["Zatvori popis", "Close the playlist"], min: ["Smanji i pauziraj", "Minimise and pause"],
    list: ["Pjesme", "Songs"], suggest: ["Predloži pjesmu", "Suggest a song"], picks: ["Vaši prijedlozi", "Visitor picks"],
    find: ["Traži pjesmu ili izvođača", "Find a song or artist"], none: ["Nema te pjesme na popisu. Predloži je!", "Not on the list yet. Suggest it!"],
    yt: ["Otvori na YouTubeu", "Open on YouTube"], load: ["Učitavam…", "Loading…"], tap: ["Dodirni video za početak", "Tap the video to start"],
    skip: ["Ovaj video se ovdje ne može pustiti. Idemo dalje.", "This video can’t play here. Moving on."], fail: ["YouTube trenutno nije dostupan.", "YouTube can’t be reached right now."],
    end: ["Hvala što ste ostali do kraja.", "Thank you for staying to the end."],
    ask: ["Koja je tvoja omiljena Ex-Yu pjesma?", "What’s your favourite Ex-Yu song?"],
    fSong: ["Pjesma", "Song"], fArtist: ["Izvođač", "Artist"], fYt: ["YouTube poveznica", "YouTube link"], fName: ["Tvoje ime", "Your name"], fCity: ["Grad", "City"], fNote: ["Zašto baš ta?", "Why this one?"], opt: ["neobavezno", "optional"],
    pub: ["Ime, grad i poruka bit će javno vidljivi.", "Your name, city and note will be public."],
    send: ["Pošalji prijedlog", "Send my pick"], sending: ["Šaljem…", "Sending…"],
    ok: ["Hvala! Tvoja je pjesma na popisu.", "Thank you! Your song is on the wall."], held: ["Hvala! Pregledat ćemo prijedlog prije objave.", "Thank you! We’ll review your pick before it appears."], dup: ["Tu si pjesmu već poslao danas. Hvala!", "You already sent that one today. Thank you!"],
    required: ["Upiši naziv pjesme i izvođača.", "Enter a song title and an artist."], too_long: ["Tekst je predug.", "That text is too long."], no_links: ["Poveznice idu samo u polje za YouTube.", "Links only go in the YouTube field."],
    invalid_youtube: ["Ta YouTube poveznica ne radi. Provjeri je ili ostavi prazno.", "That YouTube link doesn’t work. Check it or leave it blank."], rate_limited: ["Puno prijedloga odjednom! Pokušaj ponovno za desetak minuta.", "That’s a lot of picks! Try again in about ten minutes."], err: ["Slanje nije uspjelo. Pokušaj ponovno.", "That didn’t send. Please try again."],
    empty: ["Još nema prijedloga. Budi prvi!", "No picks yet. Be the first!"], wallErr: ["Prijedlozi se trenutno ne mogu učitati.", "Picks can’t be loaded right now."], more: ["Prikaži sve", "Show all"], watch: ["Slušaj na YouTubeu", "Listen on YouTube"]
  };
  var d = document, root = d.documentElement;
  var isHr = function () { return root.lang === "hr"; };
  var t = function (k) { return TXT[k][isHr() ? 0 : 1]; };
  var pick = function (o) { return isHr() ? o.hr : o.en; };
  var P = {
    play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>', pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
    prev: '<path d="M18 6v12l-9-6zM6 6v12"/>', next: '<path d="M6 6v12l9-6zM18 6v12"/>', list: '<path d="M4 7h11M4 12h11M4 17h7M18 17V8l3 1.5"/><circle cx="16.2" cy="17" r="1.8"/>',
    down: '<path d="m6 9 6 6 6-6"/>', min: '<path d="M5 18h14"/>', vol: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
    mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', ext: '<path d="M9 6H5v13h13v-4M13 5h6v6M19 5l-9 9"/>'
  };
  var ico = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[n] + "</svg>"; };
  var btn = function (act, icon, cls) { return '<button type="button" class="jb-b ' + (cls || "") + '" data-act="' + act + '">' + ico(icon) + "</button>"; };
  var EQ = '<span class="jb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  var get = function (s, k) { try { return JSON.parse(s.getItem(k)); } catch (e) { return null; } };
  var put = function (s, k, v) { try { s.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- state ---------- */
  var ss = get(sessionStorage, "bl-jukebox") || {}, ls = get(localStorage, "bl-jukebox") || {};
  var S = { i: ss.i >= 0 && ss.i <= LAST ? ss.i : 0, alt: 0, time: +ss.time || 0, want: !!ss.want, view: ss.view === "pill" || (!ss.view && d.body.hasAttribute("data-jukebox-pill")) ? "pill" : "dock", vol: ls.vol >= 0 && ls.vol <= 100 ? ls.vol : 80, muted: !!ls.muted };
  var player = null, ready = false, playing = false, engaged = false, fails = 0, note = "", leaving = false, resumeOnOpen = false, skipTimer, tapTimer, tab = "list";
  var save = function () {
    put(sessionStorage, "bl-jukebox", { i: S.i, time: S.time, want: S.want, view: S.view === "open" ? "dock" : S.view });
    put(localStorage, "bl-jukebox", { vol: S.vol, muted: S.muted });
  };
  var vid = function () { return T[S.i].ids[S.alt] || T[S.i].ids[0]; };

  /* ---------- markup ---------- */
  var el = d.createElement("aside");
  el.className = "jb"; el.id = "jukebox"; el.lang = "hr";
  el.innerHTML =
    '<div class="jb-card">' +
      '<div class="jb-stage"><div class="jb-yt"></div></div>' +
      '<div class="jb-now"><button type="button" class="jb-thumb" data-act="toggle" tabindex="-1" aria-hidden="true"><img alt="" width="64" height="48"></button>' +
        '<button type="button" class="jb-meta" data-act="view"><span class="jb-kick">' + EQ + '<span data-kick></span></span><b data-title></b><small data-artist></small></button>' +
        '<div class="jb-ctl">' + btn("prev", "prev", "jb-side") + btn("toggle", "play", "jb-play") + btn("next", "next", "jb-side") + btn("view", "list", "jb-list") + btn("min", "min") + "</div></div>" +
      '<div class="jb-bar"><span data-cur>0:00</span><input type="range" class="jb-seek" min="0" max="1000" value="0" step="1"><span data-dur>0:00</span>' + btn("mute", "vol") + '<input type="range" class="jb-vol" min="0" max="100" step="1"><a class="jb-b jb-ext" target="_blank" rel="noopener">' + ico("ext") + "</a></div>" +
      '<p class="jb-note" role="status" hidden></p>' +
      '<div class="jb-drawer"><div class="jb-tabs" role="tablist">' + ["list", "suggest", "picks"].map(function (k) { return '<button type="button" role="tab" data-tab="' + k + '" data-t="' + k + '" id="jb-t-' + k + '" aria-controls="jb-p-' + k + '"></button>'; }).join("") + "</div>" +
        '<div class="jb-pane" role="tabpanel" id="jb-p-list" aria-labelledby="jb-t-list"><input type="search" class="jb-find" autocomplete="off"><div class="jb-tracks"></div></div>' +
        '<div class="jb-pane" role="tabpanel" id="jb-p-suggest" aria-labelledby="jb-t-suggest"><h3 data-t="ask"></h3>' +
          '<form class="sf" data-song-form novalidate>' +
            '<label><span data-t="fSong"></span><input name="song" maxlength="90" required autocomplete="off"></label><label><span data-t="fArtist"></span><input name="artist" maxlength="90" required autocomplete="off"></label>' +
            '<label class="sf-w"><span><span data-t="fYt"></span> <i data-t="opt"></i></span><input name="youtube" type="url" inputmode="url" maxlength="200" autocomplete="off" placeholder="https://youtu.be/…"></label>' +
            '<label><span><span data-t="fName"></span> <i data-t="opt"></i></span><input name="name" maxlength="40" autocomplete="given-name"></label><label><span><span data-t="fCity"></span> <i data-t="opt"></i></span><input name="city" maxlength="40" autocomplete="address-level2"></label>' +
            '<label class="sf-w"><span><span data-t="fNote"></span> <i data-t="opt"></i></span><textarea name="note" rows="2" maxlength="240"></textarea></label>' +
            '<input class="sf-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="sf-pub sf-w" data-t="pub"></p>' +
            '<button type="submit" class="sf-send" data-t="send"></button><p class="sf-msg sf-w" role="status"></p></form></div>' +
        '<div class="jb-pane" role="tabpanel" id="jb-p-picks" aria-labelledby="jb-t-picks"><ul class="sw" data-song-wall></ul></div>' +
      "</div></div>" +
    '<button type="button" class="jb-pill" data-act="restore">' + EQ + "<span><b>Ex-Yu Radio</b> <span data-title></span></span></button>";
  d.body.appendChild(el);
  var q = function (s) { return el.querySelector(s); }, qa = function (s) { return [].slice.call(el.querySelectorAll(s)); };
  var seek = q(".jb-seek"), vol = q(".jb-vol"), tracks = q(".jb-tracks"), find = q(".jb-find");

  /* ---------- rendering ---------- */
  var mmss = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); };
  var tip = function (b, s) { b.setAttribute("aria-label", s); b.title = s; };
  function list() {
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); };
    var f = norm(find.value.trim()), html = "", n = 0;
    GROUPS.forEach(function (g, gi) {
      var end = GROUPS[gi + 1] ? GROUPS[gi + 1].at : T.length, rows = "";
      for (var i = g.at; i < end; i++) {
        if (f && norm(T[i].title + " " + T[i].artist).indexOf(f) < 0) continue;
        n++;
        rows += '<li><button type="button" data-i="' + i + '"><span class="jb-n">' + (i + 1) + "</span>" + '<img alt="" loading="lazy" width="64" height="36" src="https://i.ytimg.com/vi/' + T[i].ids[0] + '/mqdefault.jpg"><span class="jb-tt"><b>' + T[i].title + "</b><small>" + T[i].artist + "</small></span>" + EQ + "</button></li>";
      }
      if (rows) html += '<section class="' + (g.sub ? "jb-fin" : "") + '"><h4>' + pick(g) + (g.sub ? "<small>" + pick(g.sub) + "</small>" : "") + "</h4><ol>" + rows + "</ol></section>";
    });
    tracks.innerHTML = n ? html : '<p class="jb-none"><button type="button" data-tab="suggest">' + t("none") + "</button></p>";
    mark();
  }
  function mark() {
    qa("[data-i]").forEach(function (b) { if (+b.dataset.i === S.i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  }
  function say(s) { note = s || ""; var n = q(".jb-note"); n.hidden = !note; n.textContent = note; }
  function paint() {
    var c = T[S.i], p = playing;
    el.dataset.view = S.view; el.dataset.playing = String(p); el.dataset.media = engaged ? "on" : "off";
    root.classList.toggle("jb-video", engaged && S.view !== "pill"); root.classList.toggle("jb-open", S.view === "open");
    qa("[data-title]").forEach(function (n) { n.textContent = c.title; });
    q("[data-artist]").textContent = c.artist;
    q("[data-kick]").textContent = !engaged ? (S.time > 1 ? t("cont") : t("ready")) : S.want && !p ? t("load") : S.i === LAST ? pick(GROUPS[2].sub) : t("name");
    var src = "https://i.ytimg.com/vi/" + c.ids[0] + "/mqdefault.jpg", im = q(".jb-thumb img"); if (im.src !== src) im.src = src;
    var pb = q(".jb-play"); pb.innerHTML = ico(p || (S.want && engaged) ? "pause" : "play"); tip(pb, p || (S.want && engaged) ? t("pause") : t("play"));
    tip(q('[data-act="prev"]'), t("prev")); tip(q('[data-act="next"]'), t("next")); tip(q('[data-act="min"]'), t("min"));
    var lb = q(".jb-list"); lb.innerHTML = ico(S.view === "open" ? "down" : "list"); tip(lb, S.view === "open" ? t("close") : t("open")); lb.setAttribute("aria-expanded", String(S.view === "open"));
    q(".jb-meta").setAttribute("aria-label", c.title + ", " + c.artist + ". " + (S.view === "open" ? t("close") : t("open")));
    var mb = q('[data-act="mute"]'); mb.innerHTML = ico(S.muted || !S.vol ? "mute" : "vol"); tip(mb, S.muted ? t("unmute") : t("mute"));
    vol.value = S.muted ? 0 : S.vol; vol.style.setProperty("--v", vol.value + "%");
    var x = q(".jb-ext"); x.href = "https://www.youtube.com/watch?v=" + vid(); tip(x, t("yt"));
    q(".jb-pill").setAttribute("aria-label", "Ex-Yu Radio: " + c.title + ". " + t("open"));
    mark();
  }
  function labels() {
    el.setAttribute("aria-label", t("name")); el.lang = isHr() ? "hr" : "en";
    qa("[data-t]").forEach(function (n) { if (!n.dataset.busy) n.textContent = t(n.dataset.t); });
    find.placeholder = t("find"); find.setAttribute("aria-label", t("find")); seek.setAttribute("aria-label", t("seek")); vol.setAttribute("aria-label", t("vol"));
    list(); paint(); walls();
  }
  function showTab(k) {
    tab = k;
    qa(".jb-tabs [data-tab]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === k)); b.tabIndex = b.dataset.tab === k ? 0 : -1; });
    qa(".jb-pane").forEach(function (p) { p.hidden = p.id !== "jb-p-" + k; });
    if (k === "picks") loadWall();
  }
  function setView(v) {
    var was = S.view; if (v === was) return;
    if (v === "pill") { resumeOnOpen = playing || (S.want && engaged); if (resumeOnOpen) pause(); }
    S.view = v; save(); paint();
    if (v === "open") { showTab(tab); center(); }
    if (was === "pill") { if (resumeOnOpen) play(); resumeOnOpen = false; q(".jb-play").focus({ preventScroll: true }); }
    if (v === "pill") q(".jb-pill").focus({ preventScroll: true });
  }
  function center() {
    var b = q('[data-i="' + S.i + '"]'), p = q("#jb-p-list"); if (!b || p.hidden) return;
    p.scrollTop += b.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight / 2 + 30;
  }

  /* ---------- YouTube ---------- */
  var loading = false;
  function boot() {
    if (loading) return; loading = true;
    var make = function () {
      player = new YT.Player(q(".jb-yt"), {
        width: "100%", height: "100%", host: "https://www.youtube-nocookie.com", videoId: vid(),
        playerVars: { playsinline: 1, rel: 0, iv_load_policy: 3, start: Math.floor(S.time), origin: location.origin },
        events: { onReady: onReady, onStateChange: onState, onError: onError, onAutoplayBlocked: blocked }
      });
    };
    if (window.YT && YT.Player) return make();
    var old = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (old) old(); make(); };
    var s = d.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true;
    s.onerror = function () { loading = false; s.remove(); S.want = false; say(t("fail")); paint(); };
    d.head.appendChild(s);
  }
  function onReady() {
    ready = true; var f = player.getIframe(); f.title = "YouTube: " + t("name");
    player.setVolume(S.vol); if (S.muted) player.mute(); else player.unMute();
    if (S.want) start();
  }
  function start() {
    clearTimeout(tapTimer);
    var cur = player.getVideoData && (player.getVideoData() || {}).video_id;
    if (cur === vid() && player.getPlayerState() !== 0) player.playVideo(); else player.loadVideoById({ videoId: vid(), startSeconds: S.time });
    tapTimer = setTimeout(function () { if (S.want && !playing && player.getPlayerState() !== 3) blocked(); }, 6000);
  }
  function blocked() { if (playing || !S.want) return; S.want = false; say(t("tap")); paint(); }
  function onState(e) {
    if (leaving) return;
    if (e.data === 2 && switching) return; /* the old song pausing, not the visitor */
    if (e.data === -1 || e.data === 3 || e.data === 1) switching = false;
    if (e.data === 1) { clearTimeout(tapTimer); playing = true; S.want = true; engaged = true; fails = 0; say(""); if (bc) bc.postMessage(me); if (S.view === "pill") { pause(); } }
    else if (e.data === 2) { playing = false; S.want = false; tick(); }
    else if (e.data === 0) { playing = false; ended(); return; }
    save(); paint();
  }
  function ended() {
    S.time = 0;
    if (S.i === LAST) { S.want = false; save(); paint(); say(t("end")); return; }
    go(S.i + 1);
  }
  function onError() {
    playing = false; clearTimeout(tapTimer); S.time = 0;
    if (S.alt + 1 < T[S.i].ids.length) { S.alt++; paint(); clearTimeout(skipTimer); skipTimer = setTimeout(function () { if (S.want) start(); else player.cueVideoById(vid()); }, 400); return; }
    if (!S.want) return;
    fails++;
    if (fails >= T.length) { S.want = false; say(t("fail")); paint(); return; }
    var n = q(".jb-note"); say(t("skip") + " ");
    var a = d.createElement("a"); a.href = "https://www.youtube.com/watch?v=" + T[S.i].ids[0]; a.target = "_blank"; a.rel = "noopener"; a.textContent = t("yt"); n.appendChild(a);
    paint(); clearTimeout(skipTimer);
    skipTimer = setTimeout(function () { if (S.i === LAST) { S.want = false; paint(); } else go(S.i + 1, true); }, 4000);
  }
  function play() { clearTimeout(skipTimer); S.want = true; engaged = true; if (!note || note === t("tap") || note === t("end")) say(""); save(); paint(); if (ready) start(); else boot(); }
  function pause() { clearTimeout(skipTimer); clearTimeout(tapTimer); S.want = false; if (ready) player.pauseVideo(); playing = false; save(); paint(); }
  function go(i, keep) {
    clearTimeout(skipTimer); S.i = (i + T.length) % T.length; S.alt = 0; S.time = 0; switching = playing; playing = false; S.want = true; engaged = true;
    seek.value = 0; seek.style.setProperty("--v", "0%"); if (!keep) say("");
    save(); paint(); center(); if (ready) start(); else boot();
  }
  function tick() {
    if (!ready || !player.getCurrentTime || !engaged) return;
    var c = player.getCurrentTime() || 0, D = player.getDuration() || 0;
    if (playing || c > 0) S.time = c;
    q("[data-cur]").textContent = mmss(c); q("[data-dur]").textContent = mmss(D);
    if (D && !seeking) { seek.value = c / D * 1000; seek.style.setProperty("--v", c / D * 100 + "%"); }
    if (player.isMuted && playing) { var m = player.isMuted(), v = player.getVolume(); if (m !== S.muted || (v !== S.vol && !m)) { S.muted = m; if (!m) S.vol = v; paint(); } }
  }
  var switching = false, seeking = false, stuckAt = -1, stuck = 0;
  setInterval(function () {
    if (!playing) { stuck = 0; return; }
    tick(); save();
    /* some videos stall on their last frame without reporting the end */
    stuck = S.time === stuckAt ? stuck + 1 : 0; stuckAt = S.time;
    if (stuck > 5 && S.time > 5 && player.getDuration() - S.time < 2) { stuck = 0; playing = false; player.pauseVideo(); ended(); }
  }, 500);

  /* ---------- controls ---------- */
  el.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.i) { var i = +b.dataset.i; if (i === S.i && engaged) { if (playing) pause(); else play(); } else go(i); return; }
    if (b.dataset.tab) { showTab(b.dataset.tab); return; }
    switch (b.dataset.act) {
      case "toggle": if (playing || (S.want && engaged)) pause(); else play(); break;
      case "prev": if (S.time > 4 && ready && engaged) { player.seekTo(0, true); S.time = 0; } else go(S.i - 1); break;
      case "next": go(S.i + 1); break;
      case "view": setView(S.view === "open" ? "dock" : "open"); break;
      case "min": setView("pill"); break;
      case "restore": setView("dock"); break;
      case "mute": S.muted = !S.muted; if (!S.muted && !S.vol) S.vol = 60; if (ready) { if (S.muted) player.mute(); else { player.unMute(); player.setVolume(S.vol); } } save(); paint(); break;
    }
  });
  q(".jb-tabs").addEventListener("keydown", function (e) {
    var k = ["list", "suggest", "picks"], m = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!m) return;
    showTab(k[(k.indexOf(tab) + m + 3) % 3]); q("#jb-t-" + tab).focus();
  });
  el.addEventListener("keydown", function (e) { if (e.key === "Escape" && S.view === "open") { setView("dock"); q(".jb-list").focus(); } });
  seek.addEventListener("input", function () { seeking = true; seek.style.setProperty("--v", seek.value / 10 + "%"); });
  seek.addEventListener("change", function () { seeking = false; if (ready && engaged && player.getDuration()) { S.time = seek.value / 1000 * player.getDuration(); player.seekTo(S.time, true); } });
  vol.addEventListener("input", function () { S.vol = +vol.value; S.muted = !S.vol; if (ready) { player.setVolume(S.vol); if (S.muted) player.mute(); else player.unMute(); } save(); paint(); });
  find.addEventListener("input", list);
  d.addEventListener("click", function (e) {
    var o = e.target.closest("[data-jukebox]");
    if (o) { e.preventDefault(); setView("open"); showTab("list"); if (!playing) play(); return; }
    /* make room for the heart film and the concierge microphone */
    if (e.target.closest("[data-heart-film],.bla-ibtn:not(.send)") && playing) pause();
  });
  /* get YouTube ready just before it is needed, so the first tap starts the music */
  el.addEventListener("pointerenter", boot, { once: true });
  el.addEventListener("focusin", boot, { once: true });
  if (matchMedia("(hover:none)").matches) window.addEventListener("touchstart", function () { setTimeout(boot, 300); }, { once: true, passive: true });
  var me = Math.random(), bc = "BroadcastChannel" in window ? new BroadcastChannel("bl-jukebox") : null;
  if (bc) bc.onmessage = function (e) { if (e.data !== me && playing) pause(); };
  window.addEventListener("pagehide", function () { tick(); leaving = true; save(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { leaving = false; playing = false; if (S.want) play(); else paint(); } });

  /* ---------- suggestions ---------- */
  var songs = null, wallState = "", expanded = false;
  function make(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function walls() {
    [].forEach.call(d.querySelectorAll("[data-song-wall]"), function (ul) {
      ul.textContent = "";
      if (!songs || !songs.length) { if (wallState) ul.appendChild(make("li", "sw-empty", t(wallState))); return; }
      var max = ul.dataset.max && !expanded ? +ul.dataset.max : songs.length;
      songs.slice(0, max).forEach(function (s) {
        var li = make("li"), a = make("div", "sw-t"); a.appendChild(make("b", "", s.song)); a.appendChild(make("span", "", s.artist)); li.appendChild(a);
        if (s.note) li.appendChild(make("p", "", s.note));
        var who = [s.name, s.city].filter(Boolean).join(", "), f = make("div", "sw-f"); if (who) f.appendChild(make("small", "", who));
        if (/^[\w-]{11}$/.test(s.yt || "")) { var l = make("a", "", t("watch")); l.href = "https://www.youtube.com/watch?v=" + s.yt; l.target = "_blank"; l.rel = "noopener nofollow ugc"; f.appendChild(l); }
        if (f.childNodes.length) li.appendChild(f);
        ul.appendChild(li);
      });
      if (songs.length > max) { var m = make("li", "sw-more"), mb = make("button", "", t("more")); mb.type = "button"; mb.onclick = function () { expanded = true; walls(); }; m.appendChild(mb); ul.appendChild(m); }
    });
  }
  var asked = 0;
  function loadWall() {
    if (Date.now() - asked < 15000) return; asked = Date.now();
    fetch(API).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { songs = j.songs || []; wallState = "empty"; walls(); })
      .catch(function () { asked = 0; if (!songs) { wallState = "wallErr"; walls(); } });
  }
  function bind(form) {
    var send = form.querySelector('[type="submit"]'), msg = form.querySelector(".sf-msg");
    var tell = function (k, bad) { msg.textContent = k ? t(k) : ""; msg.classList.toggle("bad", !!bad); };
    form.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); if (send.disabled) return;
      var b = {}; new FormData(form).forEach(function (v, k) { b[k] = String(v).trim(); });
      var miss = !b.song ? "song" : !b.artist ? "artist" : "";
      var flag = function (n) { var f = n && form.elements[n]; if (f) { f.setAttribute("aria-invalid", "true"); f.focus(); } };
      if (miss) { tell("required", true); flag(miss); return; }
      var old = send.innerHTML; send.disabled = true; send.dataset.busy = "1"; send.textContent = t("sending"); tell("");
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) { tell(TXT[j.error] ? j.error : "err", true); flag(j.field); return; }
          if (j.song) { songs = [j.song].concat(songs || []); wallState = "empty"; walls(); }
          tell(j.status === "held" ? "held" : j.status === "duplicate" ? "dup" : "ok"); form.reset();
        })
        .catch(function () { tell("err", true); })
        .then(function () { send.disabled = false; delete send.dataset.busy; send.innerHTML = old; if (send.dataset.t) send.textContent = t(send.dataset.t); });
    });
  }
  [].forEach.call(d.querySelectorAll("[data-song-form]"), bind);
  var pub = [].filter.call(d.querySelectorAll("[data-song-wall]"), function (n) { return !el.contains(n); })[0];
  if (pub) { if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); loadWall(); } }, { rootMargin: "800px" }); io.observe(pub); } else loadWall(); }

  /* ---------- start ---------- */
  d.addEventListener("bl:lang", labels);
  showTab("list"); labels();
  if (S.want && S.view !== "pill") play();
  requestAnimationFrame(function () { el.classList.add("in"); });
  window.BLJukebox = { tracks: T, go: go, play: play, pause: pause, view: setView, state: function () { return { i: S.i, time: S.time, playing: playing, view: S.view, video: vid(), note: note }; } };
})();
