/* Bella Lunta Krk — "I love Krk 'Lunta'" Heart Photo Portal
   Two-photo capture, branded canvas preview, and submission queue.
   Queue: IndexedDB (photos) + localStorage (index). If window.BL_CONFIG.heartQueueEndpoint is set,
   submissions are POSTed as multipart/form-data to the Bella Lunta Grok auto-poster. */
(function () {
  "use strict";
  const CFG = window.BL_CONFIG || {};
  const HASHTAGS = ["#ILoveKrk", "#Lunta", "#BellaLunta", "#BellaLuntaCafeBar", "#KrkIsland", "#GradKrk", "#VisitKrk", "#Croatia"];
  const $ = (s) => document.querySelector(s);
  const state = { photo1: null, photo2: null, img1: null, img2: null };
  const canvas = $("#post-canvas"), ctx = canvas.getContext("2d");
  const captionEl = $("#post-caption"), statusEl = $("#queue-status");
  const submitBtn = $("#submit-btn"), downloadBtn = $("#download-btn");
  const logo = new Image(); logo.src = "assets/img/favicon.svg";
  const heartBg = new Image(); heartBg.src = "assets/renders/05-lunta-heart-photo-spot.webp";
  [logo, heartBg].forEach((im) => { im.onload = draw; });

  /* ---------- storage ---------- */
  function idb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("bella-lunta-heart-queue", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("submissions", { keyPath: "id" });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  async function idbPut(rec) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction("submissions", "readwrite"); tx.objectStore("submissions").put(rec); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
  async function idbAll() { const db = await idb(); return new Promise((res, rej) => { const r = db.transaction("submissions").objectStore("submissions").getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }

  /* ---------- image loading (respect EXIF orientation where supported) ---------- */
  async function fileToImage(file) {
    if (!file || !/^image\//.test(file.type)) throw new Error("Please choose an image file.");
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch (e) {
      bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    }
    // downscale large phone photos
    const max = 1800, w = bmp.width, h = bmp.height, k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return c;
  }
  function showThumb(n, srcCanvas) {
    const drop = $("#drop" + n);
    drop.querySelectorAll("img.preview").forEach((x) => x.remove());
    const ph = drop.querySelector(".ph");
    if (srcCanvas) { const img = document.createElement("img"); img.className = "preview"; img.alt = "Photo " + n + " preview"; img.src = srcCanvas.toDataURL("image/jpeg", 0.85); drop.appendChild(img); ph.style.display = "none"; }
    else ph.style.display = "";
    $("#step" + n).classList.toggle("done", !!srcCanvas);
  }
  async function setPhoto(n, file) {
    try {
      const c = await fileToImage(file);
      state["photo" + n] = file; state["img" + n] = c;
      showThumb(n, c); draw(); updateButtons();
    } catch (e) { window.BL.toast(e.message || "Could not read that image."); }
  }
  ["1", "2"].forEach((n) => {
    const input = $("#photo" + n), drop = $("#drop" + n);
    input.addEventListener("change", () => input.files[0] && setPhoto(n, input.files[0]));
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("drag"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("drag"); }));
    drop.addEventListener("drop", (e) => { const f = e.dataTransfer.files[0]; if (f) setPhoto(n, f); });
  });
  document.querySelectorAll("[data-camera]").forEach((b) => b.addEventListener("click", () => {
    const input = $("#" + b.dataset.camera); input.setAttribute("capture", "environment"); input.click();
    setTimeout(() => input.removeAttribute("capture"), 500);
  }));
  document.querySelectorAll("[data-clear]").forEach((b) => b.addEventListener("click", () => {
    const n = b.dataset.clear.slice(-1); state["photo" + n] = null; state["img" + n] = null; $("#photo" + n).value = ""; showThumb(n, null); draw(); updateButtons();
  }));

  /* ---------- caption ---------- */
  function cleanHandle(h) { h = (h || "").trim().replace(/^@+/, "").replace(/\s+/g, ""); return h ? "@" + h : ""; }
  function caption() {
    const handle = cleanHandle($("#handle").value);
    const note = $("#note").value.trim();
    let s = "I love Krk “Lunta” ❤️";
    if (handle) s += "\n" + handle + " at the Bella Lunta Heart 🌊";
    if (note) s += "\n" + note;
    s += "\n\n" + HASHTAGS.join(" ");
    return s;
  }
  function renderCaption() {
    const txt = caption();
    const esc = txt.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    captionEl.innerHTML = "<b>bellaluntacafebar</b> " + esc.replace(/(#[\p{L}\p{N}_]+)/gu, '<span class="hashtags">$1</span>').replace(/(@[\w.]+)/g, '<span class="hashtags">$1</span>');
  }
  ["handle", "note", "platform"].forEach((id) => $("#" + id).addEventListener("input", () => { renderCaption(); draw(); }));
  $("#consent").addEventListener("change", updateButtons);

  /* ---------- canvas drawing ---------- */
  function cover(img, x, y, w, h, radius) {
    ctx.save();
    ctx.beginPath();
    if (radius) ctx.roundRect(x, y, w, h, radius); else ctx.rect(x, y, w, h);
    ctx.clip();
    const k = Math.max(w / img.width, h / img.height), dw = img.width * k, dh = img.height * k;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }
  function heartPath(cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.35);
    ctx.bezierCurveTo(cx - s * 0.55, cy - s * 0.05, cx - s * 0.5, cy - s * 0.55, cx, cy - s * 0.22);
    ctx.bezierCurveTo(cx + s * 0.5, cy - s * 0.55, cx + s * 0.55, cy - s * 0.05, cx, cy + s * 0.35);
    ctx.closePath();
  }
  function placeholder(x, y, w, h, label, radius) {
    ctx.save(); ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
    ctx.strokeStyle = "rgba(243,211,138,.7)"; ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "500 38px Outfit, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2); ctx.restore();
  }
  function draw() {
    const W = canvas.width, H = canvas.height;
    // background
    if (heartBg.complete && heartBg.naturalWidth) { cover(heartBg, 0, 0, W, H); }
    else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#f7b267"); g.addColorStop(1, "#0b3b4a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const ov = ctx.createLinearGradient(0, 0, 0, H); ov.addColorStop(0, "rgba(6,30,40,.72)"); ov.addColorStop(.45, "rgba(6,30,40,.45)"); ov.addColorStop(1, "rgba(6,30,40,.88)");
    ctx.fillStyle = ov; ctx.fillRect(0, 0, W, H);

    // header
    if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, 56, 52, 84, 84);
    ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.font = "600 46px 'Cormorant Garamond', Georgia, serif"; ctx.fillText("Bella Lunta Cafe Bar", 160, 92);
    ctx.font = "500 24px Outfit, sans-serif"; ctx.fillStyle = "#f3d38a"; ctx.fillText("LUNTA · KRK ISLAND · CROATIA", 160, 126);

    // title
    ctx.textAlign = "center"; ctx.fillStyle = "#fff";
    ctx.font = "italic 600 118px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("I love Krk", W / 2, 262);
    ctx.fillStyle = "#f3d38a"; ctx.font = "italic 600 104px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("“Lunta”", W / 2, 362);

    // Photo 2 — big heart-shaped / rounded frame
    const px = 90, py = 400, pw = W - 180, ph = 660;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(px - 10, py - 10, pw + 20, ph + 20, 40); ctx.fill(); ctx.restore();
    if (state.img2) cover(state.img2, px, py, pw, ph, 32); else placeholder(px, py, pw, ph, "Photo 2 · You inside the Lunta Heart ♥", 32);

    // Photo 1 — social profile inset card
    const iw = 300, ih = 380, ix = px + pw - iw + 30, iy = py + ph - ih + 40;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(ix - 10, iy - 10, iw + 20, ih + 20, 28); ctx.fill(); ctx.restore();
    if (state.img1) cover(state.img1, ix, iy, iw, ih, 20); else { ctx.fillStyle = "#eaf7f8"; ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 20); ctx.fill(); ctx.fillStyle = "#0b3b4a"; ctx.font = "500 30px Outfit, sans-serif"; ctx.textAlign = "center"; ctx.fillText("Photo 1", ix + iw / 2, iy + ih / 2 - 14); ctx.fillText("your socials", ix + iw / 2, iy + ih / 2 + 26); }
    const handle = cleanHandle($("#handle").value);
    if (handle) {
      ctx.font = "600 30px Outfit, sans-serif"; const tw = Math.min(iw + 40, ctx.measureText(handle).width + 40);
      ctx.fillStyle = "#0b3b4a"; ctx.beginPath(); ctx.roundRect(ix + iw / 2 - tw / 2, iy + ih - 22, tw, 52, 26); ctx.fill();
      ctx.fillStyle = "#f3d38a"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(handle, ix + iw / 2, iy + ih + 5, iw); ctx.textBaseline = "alphabetic";
    }

    // heart badge
    ctx.save(); ctx.fillStyle = "#e0415b"; heartPath(px + 70, py + 66, 110); ctx.fill(); ctx.restore();
    ctx.fillStyle = "#fff"; ctx.font = "700 44px Outfit, sans-serif"; ctx.textAlign = "center"; ctx.fillText("♥", px + 70, py + 76);

    // footer hashtags
    ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.font = "500 27px Outfit, sans-serif";
    ctx.fillText(HASHTAGS.slice(0, 4).join("  "), W / 2, H - 92);
    ctx.fillStyle = "#f3d38a"; ctx.fillText(HASHTAGS.slice(4).join("  ") + "   ·   bellaluntakrk.com", W / 2, H - 50);
  }

  function updateButtons() {
    const ready = !!(state.photo1 && state.photo2);
    submitBtn.disabled = !(ready && $("#consent").checked);
    downloadBtn.disabled = !ready;
  }

  downloadBtn.addEventListener("click", () => canvas.toBlob((b) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "i-love-krk-lunta.jpg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, "image/jpeg", 0.92));

  /* ---------- submit ---------- */
  function canvasBlob() { return new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.9)); }
  $("#heart-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!(state.photo1 && state.photo2 && $("#consent").checked)) return;
    submitBtn.disabled = true; submitBtn.textContent = "Sending…";
    const id = "heart-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
    const meta = {
      id, submitted_at: new Date().toISOString(),
      platform: $("#platform").value, handle: cleanHandle($("#handle").value), note: $("#note").value.trim(),
      consent: true, guardian: $("#adult").checked, lang: window.BL.lang(),
      caption: caption(), hashtags: HASHTAGS,
      post_text: "I love Krk “Lunta”",
      actions_requested: ["post_to_all_bella_lunta_social", "follow_submitter_account", "tag_submitter", "add_local_hashtags", "tag_bella_lunta_cafe_bar"],
      source: { page: location.href, user_agent: navigator.userAgent },
      status: "queued"
    };
    const preview = await canvasBlob();
    let stored = false;
    try {
      await idbPut(Object.assign({}, meta, { photo1: state.photo1, photo1_name: state.photo1.name, photo2: state.photo2, photo2_name: state.photo2.name, preview }));
      const idx = JSON.parse(localStorage.getItem("bl-heart-queue") || "[]"); idx.push(meta); localStorage.setItem("bl-heart-queue", JSON.stringify(idx));
      stored = true;
    } catch (err) { console.warn("queue storage failed", err); }

    let remote = false, remoteErr = "";
    const endpoint = CFG.heartQueueEndpoint;
    if (endpoint) {
      try {
        const fd = new FormData();
        fd.append("photo1", state.photo1, state.photo1.name || "photo1.jpg");
        fd.append("photo2", state.photo2, state.photo2.name || "photo2.jpg");
        fd.append("preview", preview, id + "-preview.jpg");
        Object.entries(meta).forEach(([k, v]) => fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v)));
        const r = await fetch(endpoint, { method: "POST", body: fd });
        remote = r.ok; if (!r.ok) remoteErr = "HTTP " + r.status;
      } catch (err) { remoteErr = String(err.message || err); }
    }
    statusEl.classList.add("show");
    if (remote) statusEl.innerHTML = "✅ Thank you! Your Lunta Heart moment <b>" + id + "</b> was sent to the Bella Lunta poster. We'll follow and tag you soon. ♥";
    else if (stored) statusEl.innerHTML = "✅ Thank you! Your Lunta Heart moment <b>" + id + "</b> is saved in the submission queue" + (endpoint ? " (upload will retry: " + remoteErr + ")" : "") + ". Bella Lunta will post it with “I love Krk ‘Lunta’” ♥";
    else statusEl.innerHTML = "⚠️ We couldn't save your submission on this device. Please download the preview and show it at Bella Lunta Cafe Bar.";
    window.BL.toast(remote || stored ? "Sent! I love Krk “Lunta” ♥" : "Submission failed");
    submitBtn.textContent = "♥ Send to Bella Lunta"; updateButtons();
    document.dispatchEvent(new CustomEvent("bl:heart-submitted", { detail: { id, remote, stored } }));
  });

  /* Public helper for staff / the poster bot: list queued submissions held in this browser. */
  window.BLHeartQueue = { list: idbAll, endpoint: () => CFG.heartQueueEndpoint || null, hashtags: HASHTAGS };

  renderCaption(); draw(); updateButtons();
})();
