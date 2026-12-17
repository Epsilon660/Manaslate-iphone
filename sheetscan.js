/* Fill a character from a photo of a paper sheet. Reads on the phone (Tesseract, offline), finds the printed
   labels (STR, HIT POINTS, ARMOR CLASS...) and takes the handwriting next to them. Handwriting is hard to
   read, so everything lands on a review screen first, next to the photo. */
"use strict";

const Scan = {
  initP: null,
  lib(f) { return new URL("lib/" + f, location.href).href; },
  simdOK() { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } },
  load(src) { return new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error("Couldn't load the sheet reader.")); document.head.appendChild(s); }); },
  init() {
    if (this.initP) return this.initP;
    this.initP = (async () => {
      if (!window.Tesseract) await this.load(this.lib("tesseract.min.js"));
      return Tesseract.createWorker("eng", 1, {
        workerPath: this.lib("worker.min.js"), corePath: this.lib(this.simdOK() ? "tesseract-core-simd-lstm.wasm.js" : "tesseract-core-lstm.wasm.js"),
        langPath: this.lib("").replace(/\/$/, ""), workerBlobURL: false, cacheMethod: "none", gzip: false,
      });
    })();
    this.initP.catch(() => { this.initP = null; });
    return this.initP;
  },
  /* Photo to a gray, evened-out canvas at most 2400 px long. */
  async prepare(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("That photo couldn't be opened.")); i.src = url; });
      const k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      const g = cv.getContext("2d"); g.drawImage(img, 0, 0, cv.width, cv.height);
      const d = g.getImageData(0, 0, cv.width, cv.height); const px = d.data;
      let lo = 255, hi = 0; const hist = new Uint32Array(256);
      for (let i = 0; i < px.length; i += 4) { const v = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000 | 0; px[i] = v; hist[v]++; }
      let n = 0; const total = px.length / 4;
      for (let v = 0; v < 256; v++) { n += hist[v]; if (n > total * .02 && lo === 255) lo = v; if (n > total * .98) { hi = v; break; } }
      const span = Math.max(30, hi - lo);
      for (let i = 0; i < px.length; i += 4) { const v = clamp(Math.round((px[i] - lo) * 255 / span), 0, 255); px[i] = px[i + 1] = px[i + 2] = v; }
      g.putImageData(d, 0, 0);
      return { canvas: cv, preview: cv.toDataURL("image/jpeg", .7) };
    } finally { URL.revokeObjectURL(url); }
  },
  async words(canvas, onStep) {
    if (onStep) onStep("Loading the reader...");
    const w = await this.init();
    const out = [];
    for (const psm of ["11", "3"]) {
      if (onStep) onStep(psm === "11" ? "Reading the sheet..." : "Reading it a second way...");
      try { await w.setParameters({ tessedit_pageseg_mode: psm }); } catch (e) { /* keep going */ }
      const { data } = await w.recognize(canvas, {}, { text: true, tsv: true });
      for (const w of parseTsv(data.tsv || "")) if (!out.some(o => o.t === w.t && Math.abs(o.x - w.x) < w.h && Math.abs(o.y - w.y) < w.h)) out.push(w);
    }
    return out;
  },
  /* Single handwritten digits get lost in a whole-page read, so the box around a label is read again on its own, digits only. */
  async digitsNear(canvas, label, W, H) {
    const w = await this.init();
    const x = Math.max(0, label.x + label.w / 2 - W * .08), y = Math.max(0, label.y - H * .015), cw = Math.min(W - x, W * .16), ch = Math.min(H - y, H * .085);
    const cv = document.createElement("canvas"); cv.width = Math.round(cw * 2); cv.height = Math.round(ch * 2);
    const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(canvas, x, y, cw, ch, 0, 0, cv.width, cv.height);
    try { await w.setParameters({ tessedit_pageseg_mode: "6", tessedit_char_whitelist: "0123456789+-" }); } catch (e) { /* keep going */ }
    try {
      const { data } = await w.recognize(cv, {}, { text: true, tsv: true });
      const over = t => t.x < label.x + label.w && t.x + t.w > label.x && t.y < label.y + label.h && t.y + t.h > label.y;   // the printed label itself
      return parseTsv(data.tsv || "").map(t => ({ t: t.t, x: x + t.x / 2, y: y + t.y / 2, w: t.w / 2, h: t.h / 2, conf: t.conf })).filter(t => !over(t));
    } finally { try { await w.setParameters({ tessedit_char_whitelist: "" }); } catch (e) { /* keep going */ } }
  },
};
function parseTsv(tsv) {
  const words = [];
  for (const line of tsv.split("\n")) {
    const c = line.split("\t"); if (c.length < 12 || c[0] !== "5") continue;
    const t = c.slice(11).join(" ").trim(); if (!t) continue;
    words.push({ t, x: +c[6], y: +c[7], w: +c[8], h: +c[9], conf: +c[10] });
  }
  return words;
}

/* Sheet class panels name the class even when the handwriting doesn't. */
const CLASS_HINTS = [["Wizard", /arcane\s*tradition|school\s*of\s*magic|spellbook|arcane\s*recovery/i], ["Fighter", /fighting\s*style|martial\s*archetype|action\s*surge|second\s*wind/i],
  ["Sorcerer", /sorcer\w*\s*origin|sorcery\s*points|metamagic/i], ["Cleric", /divine\s*domain|channel\s*divinity|seraphic/i], ["Paladin", /sacred\s*oath|lay\s*on\s*hands|crusader/i],
  ["Monk", /monastic|ki\s*points|focus\s*points|wayfarer/i], ["Warlock", /otherworldly\s*patron|pact\s*boon|invocations/i], ["Barbarian", /primal\s*path|rage/i],
  ["Bard", /bard\w*\s*college|bardic/i], ["Druid", /druid\w*\s*circle|wild\s*shape/i], ["Ranger", /ranger\s*archetype|favou?red\s*enemy|hunter's\s*mark/i],
  ["Rogue", /roguish|sneak\s*attack|cunning\s*action/i], ["Artificer", /artificer|infusions?/i]];

/* Finds values next to printed labels. Handwriting sits just above or beside its label on these sheets. */
async function readSheetDeep(canvas, words, onStep) {
  const W = canvas.width, H = canvas.height;
  let found = readSheet(words, W, H);
  const miss = [["str", /^STR/i], ["dex", /^DEX/i], ["con", /^CON$/i], ["int", /^INT$/i], ["wis", /^WIS/i], ["cha", /^CHA$/i]].filter(([k]) => found[k] == null);
  for (const [k, re] of miss) {
    const lab = words.find(w => re.test(w.t)); if (!lab) continue;
    if (onStep) onStep("Looking closer at " + k.toUpperCase() + "...");
    const extra = await Scan.digitsNear(canvas, lab, W, H);
    found = Object.assign(readSheet(words.concat(extra), W, H), found);
  }
  return found;
}
function readSheet(words, W, H) {
  const text = words.map(w => w.t).join(" ");
  const found = {};
  const num = w => { const m = w.t.replace(/^[Bb]$/, "8").replace(/^[Gb]$/, "6").replace(/^[Zz]$/, "2").replace(/[Oo]/g, "0").replace(/[lI|]/g, "1").replace(/[Ss](?=\d)/g, "5").replace(/(\d)[Ss]/g, "$15").match(/^[+-]?(\d{1,3})$/); return m ? +m[1] : null; };
  const signed = w => /^[+-]/.test(w.t);
  const cx = w => w.x + w.w / 2, cy = w => w.y + w.h / 2;
  const near = (a, maxDx, maxDy, pick) => {
    let best = null, bd = 1e9;
    for (const w of words) {
      if (w === a) continue; const dx = Math.abs(cx(w) - cx(a)), dy = cy(w) - cy(a);
      if (dx > maxDx || Math.abs(dy) > maxDy) continue; const v = pick(w); if (v == null) continue;
      const d = dx + Math.abs(dy) * 1.2; if (d < bd) { bd = d; best = v; }
    }
    return best;
  };
  const label = re => words.filter(w => re.test(w.t));
  // Ability scores: the score is the plain number in or under the circle; the signed one is the modifier.
  for (const [k, re] of [["str", /^STR/i], ["dex", /^DEX/i], ["con", /^CON$/i], ["int", /^INT$/i], ["wis", /^WIS/i], ["cha", /^CHA$/i]]) {
    for (const a of label(re)) {
      const v = near(a, W * .07, H * .05, w => { const n = num(w); return n != null && !signed(w) && n >= 1 && n <= 30 ? n : null; });
      if (v != null) { found[k] = v; break; }
    }
  }
  const pickNum = (re, lo, hi, dx = .1, dy = .05) => { for (const a of label(re)) { const v = near(a, W * dx, H * dy, w => { const n = num(w); return n != null && n >= lo && n <= hi ? n : null; }); if (v != null) return v; } return null; };
  const hp = pickNum(/^MAX/i, 1, 400) ?? pickNum(/^HIT$/i, 1, 400, .12, .07); if (hp != null) found.hpMax = hp;
  const cur = pickNum(/^CURRENT/i, 0, 400); if (cur != null) found.hpCur = cur;
  const ac = pickNum(/^ARMOU?R$/i, 5, 30, .1, .08) ?? pickNum(/^CLASS$/i, 5, 30, .1, .06); if (ac != null) found.ac = ac;
  const sp = pickNum(/^SPEED/i, 5, 120, .1, .05); if (sp != null) found.speed = sp + " ft";
  const lvl = pickNum(/^(LVL|LEVEL)$/i, 1, 20, .08, .04); if (lvl != null) found.level = lvl;
  // Words written on the line just above a small printed label: NAME, BACKGROUND, SPECIES.
  const above = re => { for (const a of label(re)) {
    const line = words.filter(w => w !== a && cy(w) < cy(a) && cy(a) - cy(w) < H * .045 && w.x < a.x + W * .3 && w.x + w.w > a.x - W * .02 && !/^[A-Z ]{3,}$/.test(w.t) && w.conf > 30)
      .sort((p, q) => p.x - q.x).map(w => w.t).join(" ").replace(/[_\-.]{2,}/g, "").trim();
    if (line.length >= 2) return line; } return ""; };
  const name = above(/^NAME$/i); if (name) found.name = name;
  const bg = above(/^BACKGROUND$/i); if (bg) found.background = bg;
  const sp2 = above(/^(SPECIES|RACE|ANCESTRY)$/i); if (sp2) found.ancestry = sp2;
  const cls = Object.keys(CLASSES).find(k => new RegExp("\\b" + k + "\\b", "i").test(text)) || (CLASS_HINTS.find(([, re]) => re.test(text)) || [])[0];
  if (cls) found.cls = cls;
  return found;
}

/* The flow: pick a photo, read it, review it, then make a new character or update the current one. */
function scanSheetFlow() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const s = openSheet("Reading your sheet", `<div class="empty"><p id="scanstep">Getting the photo ready...</p><p class="small mute">This stays on your phone. It takes about half a minute.</p></div>`);
    const step = t => { const el = $("#scanstep", s.el); if (el) el.textContent = t; };
    let prep, found = {};
    try {
      prep = await Scan.prepare(f);
      const words = await Scan.words(prep.canvas, step);
      found = await readSheetDeep(prep.canvas, words, step);
    } catch (e) { s.close(); toast(e.message || "The sheet couldn't be read.", 4000); if (!prep) return; }
    s.close(); setTimeout(() => reviewScan(found, prep.preview), 240);
  };
  inp.click();
}
function reviewScan(found, preview) {
  const c0 = newCharacter("");
  const v = (k, d) => found[k] != null ? found[k] : d;
  const mark = k => found[k] != null ? "readok" : "readno";
  const got = Object.keys(found).length;
  const body = `<p class="small" style="margin-top:0">${got ? `Read ${got} things from the photo. <b>Check each one</b>: handwriting is easy to misread. Boxes with a dashed border weren't found; fill them in from the photo.` : "The handwriting couldn't be read, but you can fill this in while looking at the photo."}</p>
    <div class="scanphoto"><img src="${preview}" alt="Your sheet"></div>
    <label class="f">Name</label><input id="sv_name" class="${mark("name")}" value="${esc(v("name", ""))}">
    <div class="grid2"><div><label class="f">Class</label><select id="sv_cls" class="${mark("cls")}">${classOptions(v("cls", "Fighter"))}</select></div><div><label class="f">Level</label><input id="sv_level" class="${mark("level")}" inputmode="numeric" value="${v("level", 1)}"></div>
    <div><label class="f">Species</label><input id="sv_ancestry" class="${mark("ancestry")}" value="${esc(v("ancestry", ""))}"></div><div><label class="f">Background</label><input id="sv_background" class="${mark("background")}" value="${esc(v("background", ""))}"></div></div>
    <h3 style="color:var(--accent);margin:14px 0 4px">Ability scores</h3>
    <div class="grid3">${ABILITIES.map(([k, n]) => `<div><label class="f">${n.slice(0, 3).toUpperCase()}</label><input id="sv_${k}" class="${mark(k)}" inputmode="numeric" value="${v(k, 10)}"></div>`).join("")}</div>
    <div class="grid3"><div><label class="f">HP max</label><input id="sv_hpMax" class="${mark("hpMax")}" inputmode="numeric" value="${v("hpMax", "")}"></div><div><label class="f">Armor class</label><input id="sv_ac" class="${mark("ac")}" inputmode="numeric" value="${v("ac", "")}"></div><div><label class="f">Speed</label><input id="sv_speed" class="${mark("speed")}" value="${esc(v("speed", c0.speed))}"></div></div>
    ${State.char ? `<label class="f">Put this on</label><select id="sv_target"><option value="new">A new character</option><option value="cur">${esc(State.char.name)} (replaces these fields)</option></select>` : ""}`;
  openSheet("Check what was read", body, {
    footer: `<button class="btn primary" data-ok>Save character</button>`,
    mount: (el, close) => {
      $("[data-ok]", el).onclick = () => {
        const g = k => $("#sv_" + k, el).value.trim();
        const target = $("#sv_target", el) && $("#sv_target", el).value === "cur" ? State.char : null;
        const c = target || newCharacter("");
        c.name = g("name") || c.name || "New adventurer";
        const lvl = clamp(int(g("level"), 1), 1, 20);
        if (!target || c.classes[0].name !== g("cls") || c.classes[0].level !== lvl) c.classes = [classEntry(g("cls"), lvl)];
        if (g("ancestry")) c.ancestry = g("ancestry"); if (g("background")) c.background = g("background");
        for (const [k] of ABILITIES) c.abilities[k] = clamp(int(g(k), 10), 1, 30);
        if (!target) applyClassSaves(c);
        const hp = int(g("hpMax"), 0); c.hp.max = hp > 0 ? hp : startingHp(c); if (!target || c.hp.cur > c.hp.max) c.hp.cur = c.hp.max;
        const ac = int(g("ac"), 0); if (ac > 0 && ac !== armorClass(c)) c.ac = Object.assign({}, c.ac, { mode: "manual", manual: ac });
        if (g("speed")) c.speed = /\d$/.test(g("speed")) ? g("speed") + " ft" : g("speed");
        if (!target) { State.chars.push(c); State.activeId = c.id; }
        saveNow(); close(); applyTheme(); go("sheet");
        toast(target ? "Sheet updated from the photo." : c.name + " created from the photo.", 3000);
      };
    },
  });
}
