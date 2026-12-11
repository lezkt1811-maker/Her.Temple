(() => {
  const STORE = "hertemple.circle.v1";
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);
  const byId = Object.fromEntries(HEALERS.map((h) => [h.id, h]));

  let state = load();
  state.awake = state.awake.filter((id) => HEALERS.some((h) => h.id === id)); // drop healers that no longer exist

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || { awake: [], finaleSeen: false }; }
    catch { return { awake: [], finaleSeen: false }; }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} }

  /* ---------- chart links ---------- */
  document.querySelectorAll("[data-chart]").forEach((a) => {
    a.href = CHART_URL; a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- navigation ---------- */
  function go(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.go === id));
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (!t) return;
    closeSheet(); hideFinale();
    go(t.dataset.go);
  });
  $("#beginBtn").addEventListener("click", () => go("quest"));

  /* ---------- starfield ---------- */
  (function stars() {
    const c = $("#stars"), ctx = c.getContext("2d");
    let pts = [];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      c.width = innerWidth * dpr; c.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((innerWidth * innerHeight) / 5000);
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * innerWidth, y: Math.random() * innerHeight,
        r: Math.random() * 1.3 + .2, p: Math.random() * 6.28, s: Math.random() * .02 + .005,
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const s of pts) {
        s.p += s.s;
        ctx.globalAlpha = .35 + Math.sin(s.p) * .3;
        ctx.fillStyle = "#fff6dd";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
      }
      if (!reduce) requestAnimationFrame(draw);
    }
    addEventListener("resize", size);
    size(); draw();
  })();

  /* ---------- wheel geometry ---------- */
  const N = HEALERS.length, STEP = 360 / N;
  const polar = (r, deg) => {
    const a = (deg - 90) * Math.PI / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  function arcPath(r0, r1, a0, a1) {
    const [x0, y0] = polar(r1, a0), [x1, y1] = polar(r1, a1);
    const [x2, y2] = polar(r0, a1), [x3, y3] = polar(r0, a0);
    return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
  }
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  function buildWheel() {
    const svg = $("#wheel");
    svg.innerHTML = "";
    const defs = el("defs", {}, svg);
    const g1 = el("radialGradient", { id: "awakeGrad", cx: "0", cy: "0", r: "470", gradientUnits: "userSpaceOnUse" }, defs);
    el("stop", { offset: "35%", "stop-color": "#2b1d6b" }, g1);
    el("stop", { offset: "100%", "stop-color": "#6b4bc4" }, g1);
    const g2 = el("radialGradient", { id: "flameGrad", cx: "50%", cy: "70%", r: "60%" }, defs);
    el("stop", { offset: "0%", "stop-color": "#fff6c8" }, g2);
    el("stop", { offset: "45%", "stop-color": "#ffb347" }, g2);
    el("stop", { offset: "100%", "stop-color": "#ff5f6d" }, g2);

    el("circle", { r: 488, fill: "none", stroke: "rgba(232,196,106,.35)", "stroke-width": 2 }, svg);
    el("circle", { r: 478, fill: "none", stroke: "rgba(232,196,106,.15)", "stroke-width": 1, "stroke-dasharray": "2 10" }, svg);

    const rotor = el("g", { class: "rotor" }, svg);
    HEALERS.forEach((h, i) => {
      const a0 = i * STEP - STEP / 2, a1 = a0 + STEP, mid = i * STEP;
      const g = el("g", {
        class: "seat", tabindex: "0", role: "button", "data-id": h.id,
        style: `--c:${h.color}`,
      }, rotor);
      el("path", { class: "seg", d: arcPath(175, 470, a0 + .6, a1 - .6) }, g);
      // Labels follow the curve of the wheel; the lower half is flipped so it reads upright.
      const flip = mid > 90 && mid < 270;
      const place = (r, cls, text) => {
        const t = el("text", {
          class: cls, x: 0, y: flip ? r : -r, "text-anchor": "middle", "dominant-baseline": "central",
          transform: `rotate(${flip ? mid + 180 : mid})`,
        }, g);
        t.textContent = text;
        return t;
      };
      place(410, "glyph", h.glyph);
      place(345, "seat-name", h.name);
      place(305, "seat-house", h.house === 13 ? "13th House" : ordinal(h.house));
      place(240, "lock", "◆");
      g.addEventListener("click", () => openSeat(h.id));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSeat(h.id); } });
    });

    const hearth = el("g", { class: "hearth", id: "hearth" }, svg);
    el("circle", { class: "hearth-core", r: 160 }, hearth);
    el("path", { class: "hearth-flame", d: "M0 -95 C 30 -55 58 -25 58 15 A 58 58 0 0 1 -58 15 C -58 -25 -30 -55 0 -95Z" }, hearth);
    const label = el("text", { class: "hearth-text", y: 115, "text-anchor": "middle" }, hearth);
    label.textContent = "SERPENT-BEARER";
    // small serpent coil on the flame
    el("path", { d: "M-22 35 C -22 5 22 5 22 -15 C 22 -35 -8 -35 -8 -50", fill: "none", stroke: "rgba(11,8,32,.55)", "stroke-width": 7, "stroke-linecap": "round" }, hearth);

    buildIntroWheel();
  }

  function buildIntroWheel() {
    const g = $("#introWheel");
    g.innerHTML = "";
    el("circle", { r: 96, fill: "none", stroke: "#e8c46a", "stroke-width": 1.5, opacity: .6 }, g);
    HEALERS.forEach((h, i) => {
      const a0 = i * STEP - STEP / 2;
      el("path", { d: arcPath(38, 90, a0 + 1, a0 + STEP - 1), fill: i % 2 ? "#2a2160" : "#352a78", stroke: "#e8c46a", "stroke-width": .6, "stroke-opacity": .5 }, g);
      const [x, y] = polar(70, i * STEP);
      const t = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 11, fill: "#f3dc9b" }, g);
      t.textContent = h.glyph;
    });
    el("circle", { r: 32, fill: "#1b1540", stroke: "#e8c46a", "stroke-width": 1 }, g);
    el("path", { d: "M0 -20 C 7 -11 12 -5 12 3 A 12 12 0 0 1 -12 3 C -12 -5 -7 -11 0 -20Z", fill: "#e8c46a" }, g);
  }

  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]) + " House";
  }

  /* ---------- render state ---------- */
  function render() {
    const awake = new Set(state.awake);
    document.querySelectorAll(".seat").forEach((g) => {
      const h = byId[g.dataset.id], on = awake.has(h.id);
      g.classList.toggle("awake", on);
      g.setAttribute("aria-label", on
        ? `${h.name}, ${h.title}. ${h.sign}, ${ordinal(h.house)}. Awakened.`
        : `Sleeping seat: ${h.sign}, ${ordinal(h.house)}. Tap to read the stone.`);
    });
    const n = awake.size;
    $("#progressLabel").textContent = `${n} of ${N} healers awakened`;
    $("#progressBar").style.width = (n / N * 100) + "%";
    $("#hearth").classList.toggle("lit", n === N);
    $("#questHint").textContent = n === 0 ? "Tap a dark seat to read its stone."
      : n < N ? `${N - n} healer${N - n === 1 ? "" : "s"} still sleep in stone.`
      : "The circle is whole. Tap any healer to hear her voice.";
    const relics = $("#relics");
    relics.innerHTML = "";
    HEALERS.forEach((h) => {
      const d = document.createElement("div");
      d.className = "relic" + (awake.has(h.id) ? " got" : "");
      d.textContent = h.relicIcon;
      d.title = awake.has(h.id) ? h.relic : "Undiscovered relic";
      relics.appendChild(d);
    });
  }

  /* ---------- seat sheet ---------- */
  let lastFocus = null;
  function openSheet(html, color) {
    lastFocus = document.activeElement;
    const s = $("#sheet");
    $("#sheetBody").innerHTML = html;
    s.style.setProperty("--c", color);
    s.hidden = false; $("#sheetBackdrop").hidden = false;
    s.scrollTop = 0;
    $("#sheetClose").focus();
  }
  function closeSheet() {
    if ($("#sheet").hidden) return;
    $("#sheet").hidden = true; $("#sheetBackdrop").hidden = true;
    if (lastFocus) lastFocus.focus({ preventScroll: true });
    if (state.awake.length === N && !state.finaleSeen) setTimeout(finale, 350);
  }
  $("#sheetClose").addEventListener("click", closeSheet);
  $("#sheetBackdrop").addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSheet(); hideFinale(); } });

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const metaLine = (h) => `${esc(h.sign)} · ${h.dates} · ${ordinal(h.house)}`;

  function openSeat(id) {
    const h = byId[id];
    if (state.awake.includes(id)) return openSheet(healerCard(h, false), h.color);
    openSheet(`
      <div class="glyph-big">${h.glyph}</div>
      <p class="eyebrow">A sleeping seat</p>
      <p class="meta">${metaLine(h)}</p>
      <blockquote class="fragment">${esc(h.fragment)}</blockquote>
      <p class="riddle-q">${esc(h.riddle.q)}</p>
      <div class="choices">
        ${h.riddle.options.map((o, i) => `<button class="choice" data-i="${i}">${esc(o)}</button>`).join("")}
      </div>
      <p class="riddle-hint" aria-live="polite"></p>`, h.color);
    let misses = 0;
    $("#sheetBody").querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      if (i === h.riddle.answer) {
        b.classList.add("right");
        awaken(h);
      } else {
        misses++;
        b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong");
        $("#sheetBody .riddle-hint").textContent = misses === 1 ? "The stone stays cold. Try again." : h.riddle.hint;
      }
    }));
  }

  function awaken(h) {
    if (!state.awake.includes(h.id)) state.awake.push(h.id);
    save();
    setTimeout(() => {
      render();
      const g = document.querySelector(`.seat[data-id="${h.id}"]`);
      g.classList.add("pulse");
      setTimeout(() => g.classList.remove("pulse"), 2600);
      openSheet(healerCard(h, true), h.color);
      if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
    }, 450);
  }

  function healerCard(h, fresh) {
    const n = state.awake.length;
    return `<div class="healer-card">
      <div class="glyph-big">${h.glyph}</div>
      <p class="eyebrow">${fresh ? "Awakened" : "Healer of the circle"}</p>
      <h3>${esc(h.name)}</h3>
      <p class="title">${esc(h.title)}</p>
      <p class="awaken-line">${esc(h.awaken)}</p>
      ${fresh ? `<div class="relic-gained">${h.relicIcon} Relic gained: ${esc(h.relic)}</div>` : ""}
      <div class="facts">
        <div class="fact wide"><b>Healing art</b><span>${esc(h.art)}</span></div>
        <div class="fact"><b>True-sky sign</b><span>${esc(h.sign)}<br>${h.dates}</span></div>
        <div class="fact"><b>House</b><span>${ordinal(h.house)}<br>${esc(h.houseTheme)}</span></div>
        <div class="fact"><b>Tree guardian</b><span>${esc(h.tree)}</span></div>
        <div class="fact"><b>Relic</b><span>${h.relicIcon} ${esc(h.relic)}</span></div>
      </div>
      ${fresh && n < N ? `<button class="btn primary" onclick="document.getElementById('sheetClose').click()">Return to the circle (${n}/${N})</button>` : ""}
      ${fresh && n === N ? `<button class="btn primary" onclick="document.getElementById('sheetClose').click()">Relight the center flame</button>` : ""}
    </div>`;
  }

  /* ---------- finale ---------- */
  function finale() {
    state.finaleSeen = true; save();
    const rotor = document.querySelector("#wheel .rotor");
    rotor.style.transform = `rotate(360deg)`;
    setTimeout(() => { $("#finale").hidden = false; $("#finaleBtn").focus(); }, 1800);
  }
  function hideFinale() { $("#finale").hidden = true; }
  $("#finaleClose").addEventListener("click", hideFinale);

  $("#resetBtn").addEventListener("click", () => {
    if (!confirm("Return all 13 healers to stone sleep and begin the quest again?")) return;
    state = { awake: [], finaleSeen: false }; save();
    document.querySelector("#wheel .rotor").style.transform = "";
    render();
  });

  /* ---------- healer finder ---------- */
  $("#birthForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#birthDate").value;
    if (!v) return;
    const [y, m, d] = v.split("-").map(Number);
    const sun = Astro.sunHealers(y, m, d);
    const moon = Astro.moonHealers(y, m, d);
    showResults(sun, moon);
  });

  function resultBlock(role, list, kind) {
    const h = list[0];
    const both = list.length > 1;
    const note = both
      ? `<p class="note">On your birth day the ${kind} crossed from ${list.map((x) => x.sign).join(" into ")}. Your birth time decides which one. ${list.slice(1).map((x) => `Your other possible healer is <strong>${esc(x.name)}, ${esc(x.title)}</strong>.`).join(" ")}</p>`
      : "";
    return `<div class="result-block" style="--c:${h.color}">
      <div class="glyph-big" style="font-size:2.6rem;color:${h.color}">${h.glyph}</div>
      <div class="role">${role}</div>
      <h3>${esc(h.name)}</h3>
      <p class="title">${esc(h.title)}</p>
      <p><strong>${esc(h.sign)}</strong> · ${ordinal(h.house)} · ${esc(h.art)}</p>
      <p>${esc(h.gift)}</p>
      <p class="note"><em>Shadow:</em> ${esc(h.shadow)}</p>
      ${note}
    </div>`;
  }

  function showResults(sun, moon) {
    const r = $("#results");
    r.hidden = false;
    r.innerHTML = `
      ${resultBlock("Your Sun healer", sun, "Sun")}
      ${resultBlock("Your Moon healer", moon, "Moon")}
      <div class="result-block locked">
        <div class="role">Your 13th-House healer</div>
        <h3>Still hidden</h3>
        <p>Your 13th house depends on your exact birth time and place. Generate your free chart to find which healer guards your threshold of rebirth.</p>
        <a class="btn primary" href="${CHART_URL}" target="_blank" rel="noopener">Generate my free 13-house chart</a>
      </div>
      <div class="share-area">
        <p class="eyebrow">Share your healer archetype</p>
        <canvas id="shareCard" width="1080" height="1350" aria-label="Your healer archetype card"></canvas>
        <div class="share-buttons">
          <button class="btn primary" id="shareBtn">Share</button>
          <button class="btn gold-outline" id="saveBtn">Save image</button>
        </div>
      </div>`;
    drawCard(sun[0], moon[0]).then(() => {
      $("#shareBtn").onclick = () => share(sun[0]);
      $("#saveBtn").onclick = () => download(sun[0]);
    });
    r.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- share card ---------- */
  function wrap(ctx, text, x, y, maxW, lh) {
    const words = text.split(" ");
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; }
      else line = test;
    }
    ctx.fillText(line, x, y);
    return y + lh;
  }

  async function drawCard(sun, moon) {
    try { await document.fonts.ready; } catch {}
    const c = $("#shareCard"), ctx = c.getContext("2d"), W = c.width, H = c.height;
    const bg = ctx.createRadialGradient(W / 2, 380, 50, W / 2, 600, 1100);
    bg.addColorStop(0, "#3d2a88"); bg.addColorStop(.5, "#1a1240"); bg.addColorStop(1, "#08061a");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      ctx.globalAlpha = Math.random() * .7 + .1; ctx.fillStyle = "#fff6dd";
      ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + .3, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(232,196,106,.6)"; ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = "rgba(232,196,106,.25)"; ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    // 13-seat ring with the Sun healer's seat lit
    const cx = W / 2, cy = 400, R = 200, r0 = 110, step = Math.PI * 2 / 13;
    HEALERS.forEach((h, i) => {
      const a0 = i * step - step / 2 - Math.PI / 2 + .01, a1 = a0 + step - .02;
      ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.arc(cx, cy, r0, a1, a0, true); ctx.closePath();
      const on = h.id === sun.id;
      ctx.fillStyle = on ? h.color : "rgba(255,255,255,.08)";
      ctx.shadowColor = on ? h.color : "transparent"; ctx.shadowBlur = on ? 40 : 0;
      ctx.fill(); ctx.shadowBlur = 0;
    });
    ctx.fillStyle = "#e8c46a"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "110px 'Segoe UI Symbol','Noto Sans Symbols','Apple Symbols',sans-serif";
    ctx.fillText(sun.glyph, cx, cy + 4);

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#e8c46a"; ctx.font = "600 30px Cinzel, serif";
    ctx.fillText("MY SUN HEALER", cx, 700);
    ctx.fillStyle = "#f6e6b4"; ctx.font = "700 96px Cinzel, serif";
    ctx.fillText(sun.name, cx, 805);
    ctx.fillStyle = sun.color; ctx.font = "italic 500 54px 'Cormorant Garamond', serif";
    ctx.fillText(sun.title, cx, 870);
    ctx.fillStyle = "#e9e2ff"; ctx.font = "600 36px Inter, sans-serif";
    ctx.fillText(`${sun.sign} · ${ordinal(sun.house)}`, cx, 945);
    ctx.font = "500 44px 'Cormorant Garamond', serif"; ctx.fillStyle = "#f4efff";
    let y = wrap(ctx, sun.art, cx, 1010, W - 220, 52);
    ctx.fillStyle = "#b9b0d9"; ctx.font = "500 34px Inter, sans-serif";
    ctx.fillText(`Moon healer: ${moon.name}, ${moon.title}`, cx, y + 20);
    ctx.fillStyle = "#e8c46a"; ctx.font = "700 34px Cinzel, serif";
    ctx.fillText("THE ANCIENT WOMEN'S HEALING CIRCLE", cx, 1205);
    ctx.fillStyle = "#f3dc9b"; ctx.font = "600 32px Inter, sans-serif";
    ctx.fillText("Find yours · starchart13.com", cx, 1262);
  }

  function cardBlob() {
    return new Promise((res) => $("#shareCard").toBlob(res, "image/png"));
  }
  async function share(sun) {
    const text = `My Sun healer in the Ancient Women's Healing Circle is ${sun.name}, ${sun.title} (${sun.sign}). Find yours, then get your free 13-sign, 13-house chart at starchart13.com`;
    const url = location.href.split("#")[0];
    try {
      const blob = await cardBlob();
      const file = new File([blob], `healer-${sun.id}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return await navigator.share({ files: [file], text, url, title: "My Healer Archetype" });
      }
      if (navigator.share) return await navigator.share({ text, url, title: "My Healer Archetype" });
    } catch (err) { if (err && err.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); alert("Share text copied. Paste it anywhere, and save the image to post with it."); }
    catch { download(sun); }
  }
  async function download(sun) {
    const blob = await cardBlob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `healer-${sun.id}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- init ---------- */
  buildWheel();
  render();

  const start = location.hash.slice(1);
  if (["quest", "finder", "intro"].includes(start)) go(start);
})();
