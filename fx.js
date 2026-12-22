/* Action effects: a short animation and a small sound when you attack, cast or heal.
   Everything is drawn and synthesized on the phone (no picture or sound files). More > Effects turns either off. */
"use strict";

/* Colors per damage type, also used to color-code attacks and spells. */
const DMG_COLORS = {
  acid: "#9be14a", bludgeoning: "#c9b79c", cold: "#7fd4ff", fire: "#ff7a2e", force: "#b38cff", lightning: "#ffe14d",
  necrotic: "#8f6bb3", piercing: "#d9dde3", poison: "#5fd36a", psychic: "#ff7ad9", radiant: "#ffd98a", slashing: "#ff5a5a",
  thunder: "#6fa8ff", healing: "#5fd38d", magic: "",
};
function dmgColor(type) { return DMG_COLORS[String(type || "").toLowerCase()] || ""; }

const FX = {
  ctx: null,
  on() { return State.settings.fx !== false; },
  soundOn() { return State.settings.fxSound !== false; },
  /* kind: a damage type ("fire"), "healing", "crit", "miss" or "magic". */
  play(kind, opts = {}) {
    kind = String(kind || "magic").toLowerCase();
    if (!DMG_COLORS.hasOwnProperty(kind) && kind !== "crit") kind = "magic";
    try { if (this.on()) this.draw(kind, opts); } catch (e) { /* effects never block a roll */ }
    try { if (this.soundOn()) this.sound(kind, opts); } catch (e) { /* no audio here */ }
  },

  /* ---------- animation ---------- */
  draw(kind, opts) {
    const cv = document.createElement("canvas"); cv.className = "fxlayer";
    const dpr = Math.min(window.devicePixelRatio || 1, 2); const W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; document.body.append(cv);
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const cx = W / 2, cy = H * .42; const R = Math.min(W, H);
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4fd6ff";
    const col = kind === "magic" ? accent : kind === "crit" ? "#ffe14d" : DMG_COLORS[kind];
    const P = []; const rnd = (a, b) => a + Math.random() * (b - a);
    const add = (n, f) => { for (let i = 0; i < n; i++) P.push(f(i)); };
    const spray = (n, speed, life, size, colors, grav = 0, drag = .96) => add(n, () => { const a = rnd(0, 6.283), v = rnd(speed * .3, speed);
      return { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(life * .6, life), t: 0, size: rnd(size * .5, size), c: colors[Math.floor(Math.random() * colors.length)], grav, drag }; });
    let extra = null; const dur = opts.big ? 1100 : 850;
    switch (kind) {
      case "fire": spray(opts.big ? 90 : 60, R * .022, 55, 9, ["#ff4d1a", "#ff8a2e", "#ffd166", "#fff1c1"], -.05);
        extra = (t) => { const r = R * .45 * Math.min(1, t * 2.2); const a = Math.max(0, 1 - t * 1.4); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
          gr.addColorStop(0, `rgba(255,241,193,${a})`); gr.addColorStop(.35, `rgba(255,138,46,${a * .8})`); gr.addColorStop(1, "rgba(255,60,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }; break;
      case "lightning": { const bolts = [0, 1, 2].map(() => { const pts = [[cx + rnd(-R * .3, R * .3), 0]]; let y = 0; while (y < cy) { y += rnd(18, 42); pts.push([pts[pts.length - 1][0] + rnd(-28, 28), Math.min(y, cy)]); } return pts; });
        spray(30, R * .02, 30, 4, ["#fff8c4", "#ffe14d", "#ffffff"]);
        extra = (t) => { const a = t < .5 ? (Math.random() > .3 ? 1 : .3) : Math.max(0, 1 - (t - .5) * 2); g.strokeStyle = `rgba(255,240,150,${a})`; g.lineWidth = 3; g.shadowColor = "#ffe14d"; g.shadowBlur = 18;
          for (const b of bolts) { g.beginPath(); b.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } g.shadowBlur = 0;
          if (t < .15) { g.fillStyle = `rgba(255,250,210,${.35 - t * 2})`; g.fillRect(0, 0, W, H); } }; break; }
      case "cold": spray(50, R * .016, 60, 7, ["#e8f8ff", "#7fd4ff", "#bfe9ff"], .02, .95);
        extra = (t) => { const a = Math.max(0, 1 - t * 1.3); g.strokeStyle = `rgba(191,233,255,${a})`; g.lineWidth = 2;
          for (let i = 0; i < 6; i++) { const ang = i * Math.PI / 3; const r = R * .28 * Math.min(1, t * 2.5); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); g.stroke();
            const bx = cx + Math.cos(ang) * r * .6, by = cy + Math.sin(ang) * r * .6; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ang + .6) * r * .2, by + Math.sin(ang + .6) * r * .2); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ang - .6) * r * .2, by + Math.sin(ang - .6) * r * .2); g.stroke(); } }; break;
      case "acid": case "poison": spray(45, R * .014, 60, 8, kind === "acid" ? ["#9be14a", "#d4ff7a", "#5a9e1f"] : ["#5fd36a", "#a6f0a0", "#2f8f3a"], .25, .97); break;
      case "necrotic": spray(55, R * .01, 70, 14, ["#3a2850", "#8f6bb3", "#1c1226"], -.08, .97); break;
      case "radiant": case "healing": add(kind === "healing" ? 40 : 30, () => ({ x: cx + rnd(-R * .3, R * .3), y: cy + rnd(0, R * .25), vx: rnd(-.3, .3), vy: rnd(-3, -1.2), life: rnd(40, 70), t: 0, size: rnd(3, 7), c: kind === "healing" ? (Math.random() > .5 ? "#5fd38d" : "#d9ffe6") : (Math.random() > .5 ? "#ffd98a" : "#fffbe8"), grav: 0, drag: .99, star: true }));
        extra = (t) => { const a = Math.max(0, .9 - t); g.strokeStyle = kind === "healing" ? `rgba(95,211,141,${a})` : `rgba(255,217,138,${a})`; g.lineWidth = 2;
          for (let i = 0; i < 12; i++) { const ang = i * Math.PI / 6 + t; const r1 = R * .08, r2 = R * (.12 + .3 * Math.min(1, t * 2)); g.beginPath(); g.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); g.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2); g.stroke(); } }; break;
      case "thunder": case "force": spray(24, R * .02, 35, 5, [col, "#ffffff"]);
        extra = (t) => { for (let k = 0; k < 3; k++) { const tt = t - k * .12; if (tt <= 0) continue; const r = R * .55 * tt; g.strokeStyle = col; g.globalAlpha = Math.max(0, 1 - tt * 1.3); g.lineWidth = 4 - k; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } g.globalAlpha = 1; };
        if (kind === "thunder") document.body.classList.add("fxshake"); break;
      case "psychic": extra = (t) => { for (let k = 0; k < 4; k++) { const r = R * (.08 + .12 * k + .2 * t); g.strokeStyle = col; g.globalAlpha = Math.max(0, .8 - t); g.lineWidth = 2; g.beginPath();
          for (let a = 0; a <= 6.3; a += .1) { const rr = r + Math.sin(a * 6 + t * 20) * 6; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); } g.globalAlpha = 1; }; break;
      case "slashing": spray(20, R * .015, 30, 4, ["#ffffff", "#ff9a9a"]);
        extra = (t) => { const p = Math.min(1, t * 3); const a = Math.max(0, 1 - t * 1.6); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 5; g.shadowColor = "#ff5a5a"; g.shadowBlur = 16;
          for (const off of [-16, 16]) { g.beginPath(); g.moveTo(cx - R * .3 + off, cy - R * .25); g.lineTo(cx - R * .3 + off + R * .6 * p, cy - R * .25 + R * .5 * p); g.stroke(); } g.shadowBlur = 0; }; break;
      case "piercing": spray(18, R * .02, 25, 3, ["#ffffff", "#d9dde3"]);
        extra = (t) => { const p = Math.min(1, t * 4); const a = Math.max(0, 1 - t * 1.6); g.strokeStyle = `rgba(230,236,245,${a})`; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - R * .45, cy + R * .1); g.lineTo(cx - R * .45 + R * .45 * p, cy + R * .1 - R * .1 * p); g.stroke();
          g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(cx, cy, 10 * (1 - t), 0, 7); g.fill(); }; break;
      case "bludgeoning": spray(30, R * .018, 30, 6, ["#c9b79c", "#f4ead8", "#8a7a63"], .15); document.body.classList.add("fxshake");
        extra = (t) => { const a = Math.max(0, 1 - t * 1.8); g.fillStyle = `rgba(244,234,216,${a})`; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? R * .06 : R * .16 * Math.min(1, t * 4); const ang = i * Math.PI / 8; g.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); } g.fill(); }; break;
      case "crit": spray(70, R * .025, 50, 6, ["#ffe14d", "#ffffff", "#5fd38d"]); break;
      default: spray(40, R * .016, 50, 6, [col, "#ffffff"], 0, .95);
        extra = (t) => { g.strokeStyle = col; g.globalAlpha = Math.max(0, 1 - t * 1.4); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R * .3 * Math.min(1, t * 2), 0, 7); g.stroke(); g.globalAlpha = 1; };
    }
    const t0 = performance.now();
    const frame = now => {
      const t = (now - t0) / dur; g.clearRect(0, 0, W, H);
      if (extra) extra(t);
      g.globalCompositeOperation = "lighter";
      for (const p of P) {
        p.t++; if (p.t > p.life) continue;
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.grav; p.x += p.vx; p.y += p.vy;
        const a = 1 - p.t / p.life; g.globalAlpha = a; g.fillStyle = p.c;
        if (p.star) { g.fillRect(p.x - p.size / 2, p.y - .7, p.size, 1.4); g.fillRect(p.x - .7, p.y - p.size / 2, 1.4, p.size); }
        else { g.beginPath(); g.arc(p.x, p.y, p.size * (.4 + a * .6), 0, 7); g.fill(); }
      }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      if (t < 1) requestAnimationFrame(frame); else { cv.remove(); document.body.classList.remove("fxshake"); }
    };
    requestAnimationFrame(frame);
  },

  /* ---------- sound ---------- */
  audio() {
    if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; this.ctx = new A(); }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },
  noise(ac, secs) {
    const b = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * secs)), ac.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; return s;
  },
  sound(kind) {
    const ac = this.audio(); if (!ac) return; const now = ac.currentTime;
    const out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    const env = (node, peak, a, d, at = now) => { const gn = ac.createGain(); gn.gain.setValueAtTime(0.0001, at); gn.gain.exponentialRampToValueAtTime(peak, at + a); gn.gain.exponentialRampToValueAtTime(0.0001, at + a + d); node.connect(gn); gn.connect(out); return gn; };
    const noiseHit = (secs, type, f0, f1, peak, a, q = 1, at = now) => { const n = this.noise(ac, secs); const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + secs); n.connect(f); env(f, peak, a, secs - a, at); n.start(at); n.stop(at + secs); };
    const tone = (type, f0, f1, peak, a, d, at = now) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + a + d); env(o, peak, a, d, at); o.start(at); o.stop(at + a + d + .05); };
    switch (kind) {
      case "fire": noiseHit(.9, "lowpass", 300, 2400, .9, .08, .7); noiseHit(.5, "lowpass", 1200, 200, .5, .02, .5); tone("sine", 90, 40, .6, .02, .5); break;
      case "lightning": for (let i = 0; i < 6; i++) noiseHit(.06, "highpass", 2000, 4000, .8, .005, .7, now + i * .035 + Math.random() * .02); noiseHit(.9, "lowpass", 400, 60, .7, .05, .7, now + .2); break;
      case "thunder": noiseHit(1.1, "lowpass", 300, 50, 1, .03, .7); tone("sine", 70, 30, .8, .01, .8); break;
      case "cold": [1568, 2093, 2637].forEach((f, i) => tone("sine", f, f, .18, .005, .5, now + i * .06)); noiseHit(.5, "highpass", 4000, 8000, .25, .02, .7); break;
      case "acid": case "poison": for (let i = 0; i < 5; i++) tone("sine", 300 + Math.random() * 400, 900, .2, .005, .08, now + i * .07); noiseHit(.4, "bandpass", 800, 300, .3, .02, 2); break;
      case "necrotic": tone("sawtooth", 110, 55, .25, .1, .7); tone("sawtooth", 116, 58, .2, .1, .7); noiseHit(.8, "lowpass", 600, 150, .3, .2, .7); break;
      case "radiant": [523, 659, 784, 1047].forEach(f => tone("triangle", f, f, .14, .05, .9)); break;
      case "healing": [523, 659, 784, 1047].forEach((f, i) => tone("sine", f, f, .22, .01, .35, now + i * .08)); break;
      case "psychic": { const o = ac.createOscillator(); o.type = "sine"; o.frequency.value = 520; const l = ac.createOscillator(); l.frequency.value = 9; const lg = ac.createGain(); lg.gain.value = 60; l.connect(lg); lg.connect(o.frequency); env(o, .3, .05, .7); o.start(now); l.start(now); o.stop(now + .8); l.stop(now + .8); break; }
      case "force": tone("sine", 200, 900, .4, .01, .35); noiseHit(.3, "bandpass", 1500, 500, .3, .01, 3); break;
      case "slashing": noiseHit(.22, "bandpass", 1800, 5000, .9, .01, 1.5); tone("triangle", 2400, 1800, .08, .005, .25, now + .05); break;
      case "piercing": noiseHit(.12, "highpass", 3000, 6000, .7, .005, .8); tone("square", 900, 300, .12, .005, .08); break;
      case "bludgeoning": tone("sine", 140, 45, 1, .005, .3); noiseHit(.18, "lowpass", 900, 200, .7, .005, .7); break;
      case "crit": [784, 988, 1175, 1568].forEach((f, i) => tone("triangle", f, f, .2, .01, .3, now + i * .07)); break;
      default: tone("sine", 660, 1320, .25, .01, .3); tone("sine", 990, 1980, .12, .01, .3, now + .05);
    }
  },
};
