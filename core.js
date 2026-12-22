/* Manaslate core: storage, character math, dice, World Anvil (through the key relay), backup.
   No user interface here; app.js draws the screens. */
"use strict";

const APP_VERSION = "1.2";
/* The key relay that holds the World Anvil application key. Not a secret: it only works together with each
   player's own World Anvil token. Filled in from version.json ("relay_url") by build.py. */
const DEFAULT_RELAY = "https://manaslate-relay.warhammer40roleplay.workers.dev";

const IS_ANDROID = !!window.AndroidBridge;
const IS_STANDALONE = IS_ANDROID || window.navigator.standalone === true ||
  (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);

/* ---------------- Small helpers ---------------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v, d = 0) => { const n = parseFloat(v); return isFinite(n) ? n : d; };
const int = (v, d = 0) => { const n = parseInt(v, 10); return isFinite(n) ? n : d; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sgn = n => (n >= 0 ? "+" : "\u2212") + Math.abs(n);
const deepCopy = o => JSON.parse(JSON.stringify(o));
function getPath(o, path) { return path.split(".").reduce((a, k) => (a == null ? a : a[k]), o); }
function setPath(o, path, v) {
  const ks = path.split("."); let cur = o;
  for (let i = 0; i < ks.length - 1; i++) { if (cur[ks[i]] == null || typeof cur[ks[i]] !== "object") cur[ks[i]] = {}; cur = cur[ks[i]]; }
  cur[ks[ks.length - 1]] = v;
}

/* ---------------- Storage (IndexedDB key/value, with a plain copy on Android) ---------------- */
const DB = (() => {
  let dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open("manaslate", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction("kv", mode); const s = t.objectStore("kv"); const out = fn(s);
      t.oncomplete = () => res(out && "result" in out ? out.result : undefined);
      t.onerror = () => rej(t.error);
    });
  }
  return {
    get: k => tx("readonly", s => s.get(k)),
    set: (k, v) => tx("readwrite", s => s.put(v, k)),
    del: k => tx("readwrite", s => s.delete(k)),
    keys: () => tx("readonly", s => s.getAllKeys()),
  };
})();

/* ---------------- Rules data ---------------- */
const ABILITIES = [["str", "Strength"], ["dex", "Dexterity"], ["con", "Constitution"], ["int", "Intelligence"], ["wis", "Wisdom"], ["cha", "Charisma"]];
const SKILLS = [
  ["acrobatics", "Acrobatics", "dex"], ["animal", "Animal Handling", "wis"], ["arcana", "Arcana", "int"], ["athletics", "Athletics", "str"],
  ["deception", "Deception", "cha"], ["history", "History", "int"], ["insight", "Insight", "wis"], ["intimidation", "Intimidation", "cha"],
  ["investigation", "Investigation", "int"], ["medicine", "Medicine", "wis"], ["nature", "Nature", "int"], ["perception", "Perception", "wis"],
  ["performance", "Performance", "cha"], ["persuasion", "Persuasion", "cha"], ["religion", "Religion", "int"], ["sleight", "Sleight of Hand", "dex"],
  ["stealth", "Stealth", "dex"], ["survival", "Survival", "wis"],
];
/* Class presets. caster: full, half, third, pact or none. Anyone can type a custom class instead. */
const CLASSES = {
  Artificer: { hd: 8, caster: "artificer", ab: "int", saves: ["con", "int"] },
  Barbarian: { hd: 12, caster: "none", saves: ["str", "con"] },
  Bard: { hd: 8, caster: "full", ab: "cha", saves: ["dex", "cha"] },
  Cleric: { hd: 8, caster: "full", ab: "wis", saves: ["wis", "cha"] },
  Druid: { hd: 8, caster: "full", ab: "wis", saves: ["int", "wis"] },
  Fighter: { hd: 10, caster: "none", saves: ["str", "con"] },
  Monk: { hd: 8, caster: "none", saves: ["str", "dex"] },
  Paladin: { hd: 10, caster: "half", ab: "cha", saves: ["wis", "cha"] },
  Ranger: { hd: 10, caster: "half", ab: "wis", saves: ["str", "dex"] },
  Rogue: { hd: 8, caster: "none", saves: ["dex", "int"] },
  Sorcerer: { hd: 6, caster: "full", ab: "cha", saves: ["con", "cha"] },
  Warlock: { hd: 8, caster: "pact", ab: "cha", saves: ["wis", "cha"] },
  Wizard: { hd: 6, caster: "full", ab: "int", saves: ["int", "wis"] },
};
/* Spell slots by caster level (multiclass table). Index 0 = caster level 1. */
const SLOT_TABLE = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1],
];
/* Warlock pact magic: [slots, slot level] by warlock level. */
const PACT_TABLE = [[1, 1], [2, 1], [2, 2], [2, 2], [2, 3], [2, 3], [2, 4], [2, 4], [2, 5], [2, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [4, 5]];
const DAMAGE_TYPES = ["Acid", "Bludgeoning", "Cold", "Fire", "Force", "Lightning", "Necrotic", "Piercing", "Poison", "Psychic", "Radiant", "Slashing", "Thunder"];

/* ---------------- Characters ---------------- */
function newCharacter(name) {
  return {
    id: uid(), created: Date.now(), updated: Date.now(),
    name: name || "New adventurer", player: "", ancestry: "", background: "", alignment: "", faction: "",
    classes: [{ name: "Fighter", level: 1, sub: "", hd: 10, caster: "none", ab: "" }],
    senses: "", story: {}, xp: 0, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    saveProf: {}, skills: {}, jack: false, extraProf: "", languages: "",
    ac: { mode: "auto", manual: 10, bonus: 0, unarmored: "none" },
    speed: "30 ft", initBonus: 0, passiveBonus: 0,
    hp: { max: 10, cur: 10, temp: 0 }, hdUsed: {}, death: { s: 0, f: 0 },
    inspiration: false, exhaustion: 0, conditions: [],
    attacks: [], items: [], coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
    spells: { ab: "", slotsMode: "auto", manual: {}, used: {}, pactUsed: 0, list: [] },
    trackers: [], features: "", notes: "", portrait: "",
    pins: [], theme: null, layout: null,
  };
}

/* Fill in fields that older saves don't have, so every screen can trust them. */
function normalizeChar(c) {
  const d = newCharacter(c.name);
  for (const k of Object.keys(d)) if (c[k] === undefined) c[k] = d[k];
  for (const k of ["abilities", "ac", "hp", "death", "coins", "spells", "story"]) c[k] = Object.assign({}, d[k], c[k] || {});
  if (!Array.isArray(c.classes) || !c.classes.length) c.classes = d.classes;
  for (const arr of ["attacks", "items", "trackers", "conditions", "pins"]) if (!Array.isArray(c[arr])) c[arr] = [];
  if (!Array.isArray(c.spells.list)) c.spells.list = [];
  return c;
}

/* The campaign plays the 2024 rules; the 2014 rules are a setting. */
const rules2024 = () => (State.settings.rules || "2024") === "2024";
/* 2024 exhaustion: d20 tests get -2 per level. */
const exhaustionPenalty = c => (c && rules2024() ? 2 * clamp(int(c.exhaustion, 0), 0, 6) : 0);
const mod = score => Math.floor((num(score, 10) - 10) / 2);
const totalLevel = c => c.classes.reduce((a, k) => a + clamp(int(k.level, 1), 1, 20), 0);
const profBonus = c => 2 + Math.floor((clamp(totalLevel(c), 1, 20) - 1) / 4);
const abMod = (c, ab) => (ab && c.abilities[ab] != null ? mod(c.abilities[ab]) : 0);
const saveBonus = (c, ab) => abMod(c, ab) + (c.saveProf[ab] ? profBonus(c) : 0);
function skillBonus(c, key) {
  const sk = SKILLS.find(s => s[0] === key); const lvl = int(c.skills[key], 0);
  const p = profBonus(c);
  const extra = lvl === 2 ? 2 * p : lvl === 1 ? p : (c.jack ? Math.floor(p / 2) : 0);
  return abMod(c, sk[2]) + extra;
}
const passive = (c, key) => 10 + skillBonus(c, key) + int(c.passiveBonus, 0);
const initiative = c => abMod(c, "dex") + int(c.initBonus, 0) + (c.jack ? Math.floor(profBonus(c) / 2) : 0);

function armorClass(c) {
  if (c.ac.mode === "manual") return int(c.ac.manual, 10);
  const dex = abMod(c, "dex");
  const armor = c.items.find(i => i.equipped && i.kind === "armor");
  const shield = c.items.filter(i => i.equipped && i.kind === "shield").reduce((a, s) => a + int(s.ac, 2), 0);
  let base;
  if (armor) {
    const b = int(armor.ac, 10);
    base = armor.dx === "none" ? b : armor.dx === "max2" ? b + Math.min(dex, 2) : b + dex;
  } else if (c.ac.unarmored === "barbarian") base = 10 + dex + abMod(c, "con");
  else if (c.ac.unarmored === "monk") base = 10 + dex + abMod(c, "wis");
  else if (c.ac.unarmored === "mage") base = 13 + dex;
  else base = 10 + dex;
  const magic = c.items.filter(i => i.equipped && i.acBonus).reduce((a, i) => a + int(i.acBonus, 0), 0);
  return base + shield + magic + int(c.ac.bonus, 0);
}

function castingAbility(c) {
  if (c.spells.ab) return c.spells.ab;
  const k = c.classes.find(k => k.ab);
  return k ? k.ab : "int";
}
const spellAttack = c => profBonus(c) + abMod(c, castingAbility(c));
const spellDC = c => 8 + profBonus(c) + abMod(c, castingAbility(c));

/* Slot maximums from the classes (or typed in by hand), and warlock pact slots. */
function slotMax(c) {
  if (c.spells.slotsMode === "manual") {
    const out = [];
    for (let l = 1; l <= 9; l++) out.push(int(c.spells.manual[l], 0));
    return out;
  }
  let cl = 0;
  const r2024 = rules2024();
  const casters = c.classes.filter(k => k.caster && k.caster !== "none" && k.caster !== "pact");
  for (const k of c.classes) {
    const lv = clamp(int(k.level, 1), 1, 20);
    if (k.caster === "full") cl += lv;
    else if (k.caster === "artificer") cl += Math.ceil(lv / 2);
    else if (k.caster === "half") cl += (r2024 || casters.length === 1) ? Math.ceil(lv / 2) : Math.floor(lv / 2);
    else if (k.caster === "third") cl += casters.length === 1 ? Math.ceil(lv / 3) : Math.floor(lv / 3);
  }
  // 2014 rules: a lone half caster gets no slots at level 1. Both: a lone third caster none before level 3.
  if (!r2024 && casters.length === 1 && casters[0].caster === "half" && int(casters[0].level, 1) < 2) cl = 0;
  if (casters.length === 1 && casters[0].caster === "third" && int(casters[0].level, 1) < 3) cl = 0;
  const row = cl > 0 ? SLOT_TABLE[clamp(cl, 1, 20) - 1] : [];
  const out = [];
  for (let l = 1; l <= 9; l++) out.push(row[l - 1] || 0);
  return out;
}
function pactSlots(c) {
  const w = c.classes.find(k => k.caster === "pact");
  if (!w) return null;
  const [n, lvl] = PACT_TABLE[clamp(int(w.level, 1), 1, 20) - 1];
  return { max: n, level: lvl, used: clamp(int(c.spells.pactUsed, 0), 0, n) };
}

/* Hit dice pools by die size, e.g. { 10: {max:3, used:1} } */
function hitDice(c) {
  const out = {};
  for (const k of c.classes) {
    const d = int(k.hd, 8);
    out[d] = out[d] || { max: 0, used: 0 };
    out[d].max += clamp(int(k.level, 1), 1, 20);
  }
  for (const d of Object.keys(out)) out[d].used = clamp(int(c.hdUsed[d], 0), 0, out[d].max);
  return out;
}

const carryWeight = c => c.items.reduce((a, i) => a + num(i.weight, 0) * Math.max(0, num(i.qty, 1)), 0) +
  (int(c.coins.cp) + int(c.coins.sp) + int(c.coins.ep) + int(c.coins.gp) + int(c.coins.pp)) / 50;
const carryCap = c => num(c.abilities.str, 10) * 15;

/* Attack math: ability used, to-hit and damage bonus. */
function attackAbility(c, a) {
  if (a.ability === "finesse") return abMod(c, "str") >= abMod(c, "dex") ? "str" : "dex";
  if (a.ability === "spell") return castingAbility(c);
  return a.ability === "none" ? "" : (a.ability || "str");
}
const attackHit = (c, a) => abMod(c, attackAbility(c, a)) + (a.prof !== false ? profBonus(c) : 0) + int(a.hitBonus, 0);
const attackDmgBonus = (c, a) => (a.addMod !== false ? abMod(c, attackAbility(c, a)) : 0) + int(a.dmgBonus, 0);
function attackDamageExpr(c, a) {
  const b = attackDmgBonus(c, a);
  const dice = (a.dmg || "").trim();
  if (!dice) return b ? String(b) : "";
  return b ? `${dice}${b >= 0 ? "+" : "-"}${Math.abs(b)}` : dice;
}

/* Build an attack from a rules weapon or an item. */
function attackFromWeapon(w, itemId) {
  const props = (w.p || []).map(p => p.toLowerCase());
  const ability = props.includes("finesse") ? "finesse" : (w.rn === "Ranged" ? "dex" : "str");
  return {
    id: uid(), name: w.n, ability, prof: true, hitBonus: 0, dmg: w.dd || "1d4", dmgBonus: 0, addMod: true,
    dmgType: w.dt || "", range: w.rg ? w.rg + " ft" : "5 ft", itemId: itemId || "",
    notes: [(w.p || []).join(", "), w.ms ? "Mastery: " + w.ms : ""].filter(Boolean).join(" \u00b7 "),
  };
}

/* ---------------- Dice ---------------- */
/* Rolls expressions like "1d20+5", "2d6+1d4+3", "4d6kh3", "d20". mode: "adv" or "dis" applies to the first d20. */
function rollExpr(expr, opts = {}) {
  const src = String(expr || "").toLowerCase().replace(/\s+/g, "").replace(/\u2212/g, "-");
  if (!src) return null;
  const terms = src.match(/[+-]?[^+-]+/g);
  if (!terms) return null;
  let total = 0; const parts = []; let d20 = null; let usedMode = false; let critDice = !!opts.crit;
  for (const t of terms) {
    const sign = t[0] === "-" ? -1 : 1;
    const body = t.replace(/^[+-]/, "");
    const m = body.match(/^(\d*)d(\d+|%)(?:(kh|kl)(\d+))?$/);
    if (m) {
      let n = clamp(int(m[1] || "1", 1), 1, 100);
      const sides = m[2] === "%" ? 100 : clamp(int(m[2], 6), 1, 1000);
      if (critDice) n *= 2;
      let rolls = [];
      for (let i = 0; i < n; i++) rolls.push(rand(sides));
      let kept = rolls.slice(); let dropped = [];
      if (sides === 20 && n === 1 && !usedMode && (opts.mode === "adv" || opts.mode === "dis")) {
        const r2 = rand(20); usedMode = true;
        const keep = opts.mode === "adv" ? Math.max(rolls[0], r2) : Math.min(rolls[0], r2);
        dropped = [keep === rolls[0] ? r2 : rolls[0]]; rolls = [rolls[0], r2]; kept = [keep];
      } else if (m[3]) {
        const k = clamp(int(m[4], 1), 1, n);
        const sorted = rolls.slice().sort((a, b) => (m[3] === "kh" ? b - a : a - b));
        kept = sorted.slice(0, k); dropped = sorted.slice(k);
      }
      const sum = kept.reduce((a, b) => a + b, 0);
      if (sides === 20 && d20 === null) d20 = kept[0];
      total += sign * sum;
      parts.push({ type: "dice", sign, n, sides, rolls, kept, dropped, sum });
    } else if (/^\d+$/.test(body)) {
      total += sign * int(body);
      parts.push({ type: "num", sign, value: int(body) });
    } else return null;
  }
  return { expr: src, total, parts, d20, nat20: d20 === 20, nat1: d20 === 1, mode: usedMode ? opts.mode : "" };
}
/* "2d6" scaled: dice count times k. */
function scaleDice(expr, k) { return String(expr || "").replace(/(\d*)d(\d+)/g, (m, n, d) => `${(int(n || "1", 1)) * k}d${d}`); }
/* Adds n more of a die like "1d6" onto "8d6" (upcasting). */
function addDice(expr, die, times) {
  if (!times || !die) return expr;
  const m = /^(\d+)d(\d+)$/.exec(die); if (!m) return expr;
  const re = new RegExp("(\\d*)d" + m[2] + "(?!\\d)");
  if (re.test(expr)) return expr.replace(re, (x, n) => `${int(n || "1", 1) + int(m[1]) * times}d${m[2]}`);
  return `${expr}+${int(m[1]) * times}d${m[2]}`;
}
function rand(sides) {
  if (window.crypto && crypto.getRandomValues) {
    const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / sides) * sides;
    do crypto.getRandomValues(a); while (a[0] >= lim);
    return (a[0] % sides) + 1;
  }
  return Math.floor(Math.random() * sides) + 1;
}
function describeRoll(r) {
  return r.parts.map((p, i) => {
    const s = (i === 0 && p.sign > 0) ? "" : (p.sign > 0 ? " + " : " \u2212 ");
    if (p.type === "num") return s + p.value;
    const shown = p.rolls.map(v => (p.dropped.length && !p.kept.includes(v) ? `~${v}~` : String(v)));
    return `${s}${p.n}d${p.sides}[${p.dropped.length ? p.rolls.join(",") + " keep " + p.kept.join(",") : shown.join(",")}]`;
  }).join("");
}

/* ---------------- Settings and app state ---------------- */
const State = {
  chars: [], activeId: "", settings: {}, log: [],
  get char() { return this.chars.find(c => c.id === this.activeId) || this.chars[0] || null; },
};
const DEFAULT_SETTINGS = {
  seenVersion: "", tipsOff: false, tipsSeen: {}, welcomed: false,
  relay: "", waToken: "", waUser: "", waWorld: "", rollMode: "normal",
  rules: "2024", lastBackup: 0, backupNudgeAt: 0, globalTheme: null, haptics: true,
};

async function loadAll() {
  let chars = null, settings = null, log = null, active = null;
  try {
    [chars, settings, log, active] = await Promise.all([DB.get("chars"), DB.get("settings"), DB.get("log"), DB.get("active")]);
  } catch (e) { /* storage blocked: start empty */ }
  if ((!chars || !chars.length) && IS_ANDROID) {
    try { // Android keeps a plain copy in the app's own files in case the web storage is ever wiped.
      const raw = window.AndroidBridge.readText("manaslate.json");
      if (raw) { const o = JSON.parse(raw); chars = o.chars; settings = Object.assign({}, o.settings || {}, settings || {}); }
    } catch (e) { /* ignore */ }
  }
  State.chars = (chars || []).map(normalizeChar);
  State.settings = Object.assign({}, DEFAULT_SETTINGS, settings || {});
  State.log = log || [];
  State.activeId = active || (State.chars[0] && State.chars[0].id) || "";
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

let saveTimer = null;
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 300); }
async function saveNow() {
  clearTimeout(saveTimer);
  const c = State.char; if (c) c.updated = Date.now();
  try {
    await DB.set("chars", State.chars);
    await DB.set("settings", State.settings);
    await DB.set("active", State.activeId);
  } catch (e) { console.warn("save failed", e); }
  if (IS_ANDROID) {
    try {
      const s = Object.assign({}, State.settings); delete s.waToken;
      window.AndroidBridge.writeText("manaslate.json", JSON.stringify({ chars: State.chars, settings: s }));
    } catch (e) { /* ignore */ }
  }
}
function saveLog() { DB.set("log", State.log.slice(0, 80)).catch(() => {}); }
function saveSettings() { DB.set("settings", State.settings).catch(() => {}); }

/* ---------------- Backup ---------------- */
function makeBackup() {
  const s = Object.assign({}, State.settings);
  delete s.waToken; // a player's World Anvil token never leaves the phone
  return JSON.stringify({ app: "Manaslate", format: 1, version: APP_VERSION, saved: new Date().toISOString(), chars: State.chars, settings: s }, null, 1);
}
function readBackup(text) {
  let o;
  try { o = JSON.parse(text); } catch (e) { throw new Error("That file isn't a Manaslate backup."); }
  if (!o || o.app !== "Manaslate" || !Array.isArray(o.chars)) throw new Error("That file isn't a Manaslate backup.");
  return o;
}
function applyBackup(o) {
  const keep = { waToken: State.settings.waToken, relay: State.settings.relay };
  State.chars = o.chars.map(normalizeChar);
  State.settings = Object.assign({}, DEFAULT_SETTINGS, o.settings || {}, keep, { seenVersion: APP_VERSION, welcomed: true });
  State.activeId = State.chars[0] ? State.chars[0].id : "";
}
function backupDue() {
  const s = State.settings; const now = Date.now(); const DAY = 864e5;
  if (!State.chars.length) return false;
  const hasContent = State.chars.some(c => c.items.length + c.attacks.length + c.spells.list.length > 0 || c.notes);
  if (!hasContent) return false;
  if (s.backupNudgeAt && now - s.backupNudgeAt < 7 * DAY) return false;
  const changed = Math.max(...State.chars.map(c => c.updated || 0));
  if (!s.lastBackup) return now - Math.min(...State.chars.map(c => c.created || now)) > 3 * DAY;
  return changed > s.lastBackup && now - s.lastBackup > 14 * DAY;
}

/* ---------------- World Anvil, through the key relay ---------------- */
/* The relay adds the application key. Each player sends only their own token, so World Anvil decides
   what they may read: articles and parts that aren't revealed to them never arrive. */
const WA = {
  relay() { return (State.settings.relay || DEFAULT_RELAY || "").replace(/\/+$/, ""); },
  ready() { return !!(this.relay() && State.settings.waToken); },
  async call(method, path, query, body) {
    const base = this.relay();
    if (!base) throw new Error("No relay address yet. Ask your game master for the Manaslate link.");
    if (!State.settings.waToken) throw new Error("Add your World Anvil token in More > World Anvil first.");
    const qs = query ? "?" + new URLSearchParams(query).toString() : "";
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
    let r;
    try {
      r = await fetch(`${base}/boromir/${path}${qs}`, {
        method, signal: ctl.signal,
        headers: Object.assign({ "x-auth-token": State.settings.waToken, Accept: "application/json" }, body ? { "Content-Type": "application/json" } : {}),
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      throw new Error(navigator.onLine === false ? "You're offline. Saved Codex entries still work." : "Couldn't reach the relay. Check the address, or try again.");
    } finally { clearTimeout(t); }
    let data = null;
    try { data = await r.json(); } catch (e) { /* not JSON */ }
    if (r.status === 401) throw new Error("World Anvil didn't accept your token. Make a new one and paste it again.");
    if (r.status === 403) { const e = new Error("Not revealed to you yet."); e.hidden = true; throw e; }
    if (r.status === 404) { const e = new Error("Not found, or not revealed to you yet."); e.hidden = true; throw e; }
    if (r.status === 429) throw new Error("World Anvil is busy. Wait a minute and try again.");
    if (!r.ok || !data) throw new Error((data && (data.error || data.message)) || `World Anvil answered ${r.status}.`);
    if (data.success === false) throw new Error(data.error || "World Anvil refused that request.");
    return data;
  },
  identity() { return this.call("GET", "identity"); },
  async myWorlds(userId) {
    const out = [];
    for (let off = 0; off < 500; off += 50) {
      const d = await this.call("POST", "user/worlds", { id: userId }, { limit: 50, offset: off });
      const list = d.entities || []; out.push(...list);
      if (list.length < 50) break;
    }
    return out;
  },
  async relayInfo() {
    const base = this.relay(); if (!base) return null;
    try { const r = await fetch(base + "/info"); return r.ok ? await r.json() : null; } catch (e) { return null; }
  },
  /* All articles of the campaign world this player may see (title, template, link). */
  async listArticles(worldId, onProgress) {
    const out = [];
    for (let off = 0; off < 5000; off += 50) {
      const d = await this.call("POST", "world/articles", { id: worldId }, { limit: 50, offset: off });
      const list = d.entities || []; out.push(...list);
      if (onProgress) onProgress(out.length);
      if (list.length < 50) break;
    }
    return out;
  },
  /* Timeline entries (World Anvil "history" entries) of the campaign world. Relay version 3 or newer. */
  async listHistories(worldId) {
    const out = [];
    for (let off = 0; off < 3000; off += 50) {
      const d = await this.call("POST", "world/histories", { id: worldId }, { limit: 50, offset: off });
      const list = d.entities || []; out.push(...list);
      if (list.length < 50) break;
    }
    return out;
  },
  history(id) { return this.call("GET", "history", { id, granularity: "1" }); },
  article(id) { return this.call("GET", "article", { id, granularity: "1" }); },
  image(id) { return this.call("GET", "image", { id, granularity: "1" }); },
};

/* Codex cache: the article list and every opened article stay on the phone for offline use. */
const Codex = {
  list: [], history: [], syncedAt: 0, worldId: "", worldTitle: "",
  async load() {
    const o = (await DB.get("wa.list").catch(() => null)) || {};
    this.list = o.list || []; this.history = o.history || []; this.syncedAt = o.syncedAt || 0; this.worldId = o.worldId || ""; this.worldTitle = o.worldTitle || "";
  },
  async sync(onProgress) {
    const info = await WA.relayInfo();
    const worldId = (info && info.world) || State.settings.waWorld;
    if (!worldId) throw new Error("The relay has no campaign world set yet. Your game master finishes that step.");
    const raw = await WA.listArticles(worldId, n => onProgress && onProgress("Listing " + n));
    const old = new Map(this.list.map(a => [a.id, a]));
    const list = raw.filter(a => a && a.id && a.title).map(a => Object.assign({
      id: a.id, title: a.title, cls: a.entityClass || "", url: a.url || "", tags: a.tags || "",
      cat: (a.category && a.category.title) || "", wip: !!a.isWip, upd: stamp(a.updateDate),
    }));
    /* Every article is read once so the Codex can group and filter it (and opens offline).
       Articles that haven't changed since the last sync are kept as they are. */
    let done = 0; const todo = list.slice();
    const one = async e => {
      const prev = old.get(e.id); let art = null;
      if (prev && prev.upd && prev.upd === e.upd && prev.f) { e.f = prev.f; e.img = prev.img || ""; }
      else {
        try { art = await this.fetch(e.id); } catch (err) { if (err.hidden) { e.hidden = true; } else throw err; }
        if (art) { e.f = facetsOf(art); e.img = coverId(art); }
      }
      done++; if (onProgress) onProgress(`Reading ${done}/${list.length}`);
    };
    const workers = Array.from({ length: 3 }, async () => { while (todo.length) await one(todo.shift()); });
    await Promise.all(workers);
    this.list = list.filter(e => !e.hidden);
    /* The timeline needs relay version 3. An older relay simply means no timeline entries. */
    if (info && int(info.version, 0) >= 3) {
      try { this.history = await this.syncHistory(worldId, onProgress); } catch (err) { if (!this.history) this.history = []; }
    }
    this.syncedAt = Date.now(); this.worldId = worldId; this.worldTitle = (info && info.worldTitle) || this.worldTitle;
    await DB.set("wa.list", { list: this.list, history: this.history || [], syncedAt: this.syncedAt, worldId, worldTitle: this.worldTitle });
    return this.list;
  },
  async syncHistory(worldId, onProgress) {
    const raw = (await WA.listHistories(worldId)).filter(h => h && h.id && h.title).slice(0, 400);
    const old = new Map((this.history || []).map(h => [h.id, h]));
    const out = []; const todo = raw.slice(); let done = 0;
    const one = async h => {
      const upd = stamp(h.updateDate); const prev = old.get(h.id);
      if (prev && prev.upd && prev.upd === upd) out.push(prev);
      else { try { const d = await WA.history(h.id); out.push(historyEntry(d, upd)); } catch (e) { if (!e.hidden) out.push(historyEntry(h, upd)); } }
      done++; if (onProgress) onProgress(`Timeline ${done}/${raw.length}`);
    };
    await Promise.all(Array.from({ length: 3 }, async () => { while (todo.length) await one(todo.shift()); }));
    return out;
  },
  async cached(id) { return DB.get("wa.art." + id).catch(() => null); },
  async fetch(id) {
    const a = await WA.article(id);
    const keep = Object.assign({}, a, { _savedAt: Date.now() });
    await DB.set("wa.art." + id, keep);
    return keep;
  },
  async forget(id) { await DB.del("wa.art." + id).catch(() => {}); },
  async clearAll() {
    const ks = await DB.keys().catch(() => []);
    for (const k of ks) if (String(k).startsWith("wa.")) await DB.del(k).catch(() => {});
    this.list = []; this.syncedAt = 0;
  },
};

/* One timeline entry, kept small: its date, a short text and the article it points to (if any). */
function historyEntry(h, upd) {
  const yr = v => (v == null || v === "" ? null : isFinite(+v) ? +v : null);
  const year = yr(h.year) ?? yr(h.startingYear) ?? yr(h.date && h.date.year);
  const art = [h.article, h.relatedArticle, h.mainArticle].find(x => x && typeof x === "object" && x.id);
  return { id: String(h.id), title: String(h.title || ""), upd: upd || "", year, month: yr(h.month), day: yr(h.day), endYear: yr(h.endingYear) ?? yr(h.endYear),
    when: typeof h.displayDate === "string" ? bbToText(h.displayDate) : "", sig: String(h.significance || h.importance || ""),
    text: bbToText(h.content || h.fullcontent || h.excerpt || "").slice(0, 700), art: art ? String(art.id) : "",
    era: h.era && h.era.title ? String(h.era.title) : "" };
}
function stamp(v) { if (!v) return ""; if (typeof v === "string" || typeof v === "number") return String(v); return String(v.date || v.timestamp || JSON.stringify(v)); }
function coverId(a) { const c = a && (a.cover || a.portrait); return c && typeof c === "object" && c.id != null ? String(c.id) : ""; }
/* What an article links to (as [field, id, title, template]) and its short text fields, for grouping and filters. */
function facetsOf(a) {
  const rel = [], val = [];
  for (const [k, v] of Object.entries(a)) {
    if (WA_SKIP.has(k) || WA_HIDE.has(k) || k.startsWith("_") || v == null || /secret|gm/i.test(k)) continue;
    const add = x => { if (x && typeof x === "object" && x.id && x.title) rel.push([k, String(x.id), String(x.title), x.entityClass || ""]); };
    if (Array.isArray(v)) v.forEach(add);
    else if (typeof v === "object") add(v);
    else if (typeof v === "string") { const t = bbToText(v).trim(); if (t && t.length <= 40 && !/\n/.test(t)) val.push([k, t]); }
  }
  return { rel: rel.slice(0, 40), val: val.slice(0, 30) };
}
/* World Anvil pictures: the article has the picture's number; the relay turns it into an address once, then it's kept. */
const Images = {
  mem: {},
  async url(id) {
    id = String(id); if (this.mem[id] !== undefined) return this.mem[id];
    let u = await DB.get("wa.img." + id).catch(() => null);
    if (!u && WA.ready()) {
      try { const d = await WA.image(id); u = [d.url, d.path, d.src, d.urlLarge, d.urlMedium].find(x => typeof x === "string" && /^https:\/\//.test(x)) || ""; }
      catch (e) { u = ""; }
      if (u) await DB.set("wa.img." + id, u).catch(() => {});
    }
    this.mem[id] = u || ""; return this.mem[id];
  },
  /* Fills every picture placeholder inside an element. Pictures that can't be found are removed quietly. */
  fill(root) {
    root.querySelectorAll("[data-img]").forEach(async el => {
      const id = el.dataset.img; if (!id) return; el.removeAttribute("data-img");
      const u = await this.url(id);
      // Tiles keep their emblem when there's no picture; pictures in articles just disappear.
      if (!u) { if (!el.hasAttribute("data-keep")) el.remove(); return; }
      const img = document.createElement("img"); img.src = u; img.alt = ""; img.loading = "lazy";
      img.className = (el.className.replace(/\bwaimgph\b/, "").trim() + " waimg").trim();
      img.onerror = () => { if (el.hasAttribute("data-keep")) img.replaceWith(el); else img.remove(); }; el.replaceWith(img);
    });
  },
};

/* ---------------- World Anvil text (BBCode) to safe HTML ---------------- */
/* Escapes everything first, then turns known tags into plain HTML. Game master blocks, secrets and
   subscriber-group blocks are removed outright, so nothing hidden can show even if it slipped through. */
function bbToHtml(src) {
  if (!src) return "";
  // World Anvil text is BBCode; any HTML tags in it are dropped, then everything is escaped.
  let s = esc(String(src).replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<\/?[a-z][^>]*>/gi, "")).replace(/\r\n?/g, "\n");
  // Hidden or restricted parts: drop them entirely.
  for (let i = 0; i < 3; i++) {
    s = s.replace(/\[(gm|secret|sg|subscribergroup|redacted-block)(?:[:=][^\]]*)?\][\s\S]*?\[\/\1\]/gi, "");
  }
  s = s.replace(/\[(?:secret|sg|subscribergroup)[:=][^\]]*\]/gi, "");
  s = s.replace(/\[redacted\]/gi, "\u2588\u2588\u2588\u2588");
  // Mentions: @[Name](Template:id) open that article in the app; other kinds (maps, timelines) keep their name.
  s = s.replace(/@\[([^\]]*)\]\(([A-Za-z]+):([0-9a-fA-F-]{8,})\)/g, (m, name, kind, id) =>
    /^(map|timeline|chronicle|manuscript|canvas|image|user|world|category|block|secret)$/i.test(kind)
      ? `<span class="walink plain">${name}</span>` : `<a class="walink" data-act="waView" data-id="${id}">${name}</a>`);
  s = s.replace(/\[@([^\]|]*)\|([^\]]*)\]/g, (m, id, name) => /^[0-9a-fA-F-]{8,}$/.test(id) ? `<a class="walink" data-act="waView" data-id="${id}">${name}</a>` : name).replace(/\[@[^\]]*\]/g, "");
  // Pictures: [img:123], [img:123|left|200]: a placeholder that Images.fill() swaps for the picture.
  s = s.replace(/\[img[lr]?[:=](\d+)[^\]]*\]/gi, (m, id) => `<span class="waimgph" data-img="${id}"></span>`).replace(/\[img[lr]?[:=][^\]]*\]/gi, "");
  s = s.replace(/\[url[:=](https?:\/\/[^\]\s"]+)\]([\s\S]*?)\[\/url\]/gi, '<a href="$1" target="_blank" rel="noopener">$2</a>');
  const simple = { b: "strong", i: "em", u: "u", s: "s", h1: "h3", h2: "h3", h3: "h4", h4: "h5", h5: "h5", quote: "blockquote", p: "p", ul: "ul", ol: "ol", li: "li", table: "table", tr: "tr", td: "td", th: "th", center: "div", aloud: "blockquote", spoiler: "span", small: "small", sup: "sup", sub: "sub" };
  s = s.replace(/\[(\/?)([a-z0-9]+)(?:[:=|][^\]]*)?\]/gi, (m, close, tag) => {
    tag = tag.toLowerCase();
    if (tag === "br") return "<br>";
    if (tag === "hr") return "<hr>";
    if (tag === "*") return "<li>";
    if (simple[tag]) return `<${close}${simple[tag]}>`;
    if (["section", "container", "row", "col", "aside", "sidebar", "right", "left", "justify"].includes(tag)) return close ? "</div>" : "<div>";
    return ""; // unknown tags: keep their text, drop the tag
  });
  s = s.replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
  // Tidy the gaps World Anvil leaves around headings and blocks.
  s = s.replace(/(?:\s*<br>\s*){3,}/g, "<br><br>");
  s = s.replace(/(?:<br>\s*)+(<\/?(?:h3|h4|h5|hr|div|blockquote|ul|ol|table|p)\b)/g, "$1").replace(/(<\/(?:h3|h4|h5|div|blockquote|ul|ol|table|p)>|<hr>)(?:\s*<br>)+/g, "$1");
  return s.replace(/^(?:\s*<br>)+|(?:<br>\s*)+$/g, "");
}
function bbToText(src) {
  const div = document.createElement("div"); div.innerHTML = bbToHtml(src);
  return (div.textContent || "").replace(/\s+\n/g, "\n").trim();
}

/* Turns the fields of an article into readable facts and sections, whatever template it uses. */
const WA_SKIP = new Set(["id", "title", "slug", "state", "isWip", "isDraft", "entityClass", "icon", "url", "folderId", "tags", "updateDate",
  "creationDate", "publicationDate", "notificationDate", "likes", "views", "userMetadata", "articleMetadata", "subscribergroups", "isEditable",
  "success", "position", "showSeeded", "webhookUpdate", "communityUpdate", "commentPlaceholder", "metaTitle", "metaDescription",
  "coverIsMap", "isFeaturedArticle", "isAdultContent", "isLocked", "allowComments", "allowContentCopy", "showInToc", "isEmphasized",
  "displayAuthor", "displayChildrenUnder", "displayTitle", "displaySheet", "badge", "editURL", "world", "category", "author", "cover",
  "coverSource", "portrait", "template", "pronunciation", "snippet", "seeded", "sidebarcontent", "sidepanelcontenttop", "sidepanelcontent",
  "sidebarcontentbottom", "footnotes", "fullfooter", "authornotes", "scrapbook", "credits", "secrets", "gmNotes", "gmnotes", "presentationType",
  "starred", "assets", "styles", "css", "customArticleTemplate", "orientation", "articleNext", "articlePrevious", "timeline", "prompt",
  "block", "manuscripts", "fans", "subheading", "excerpt", "content", "contentParsed", "isNsfw", "passcode", "betaReaderId"]);
/* Fields that are World Anvil housekeeping, not lore. */
const WA_HIDE = new Set(["templateType", "editor", "wordcount", "author", "license", "isFeatured", "copyright", "subscriberGroups", "visibility", "privacy", "entityType"]);
const WA_WORDS = ["holy", "symbols", "symbol", "sacred", "animals", "animal", "colors", "colours", "locations", "location", "books", "book", "texts", "text", "places", "place",
  "limitations", "relations", "relationships", "deity", "divine", "goals", "goal", "founding", "date", "dates", "naming", "traditions", "tradition", "major", "minor", "common",
  "notable", "members", "member", "ruling", "ruler", "rulers", "leader", "leaders", "power", "powers", "structure", "military", "political", "religious", "beliefs", "belief",
  "public", "agenda", "assets", "assets", "trade", "trades", "law", "laws", "known", "current", "past", "former", "related", "parent", "child", "children", "type", "types",
  "manufacturing", "materials", "material", "item", "items", "creation", "creator", "origin", "origins", "history", "significance", "mechanics", "usage", "use", "uses",
  "physical", "description", "appearance", "body", "features", "feature", "special", "abilities", "ability", "skills", "mental", "personality", "social", "life", "death",
  "place", "birth", "family", "ties", "titles", "title", "honors", "honours", "achievements", "failures", "hobbies", "quotes", "catchphrases", "speech", "wealth", "status",
  "population", "demographics", "government", "defences", "defenses", "infrastructure", "industry", "districts", "guilds", "factions", "points", "interest", "tourism",
  "architecture", "geography", "climate", "fauna", "flora", "natural", "resources", "ecosystem", "localization", "region", "regions", "alternative", "names", "name",
  "demonym", "inhabitants", "owner", "owners", "tenets", "domains", "domain", "worship", "worshipers", "clergy", "rites", "holidays", "holiday", "ranks", "rank"];
function splitWords(k) {
  if (/[A-Z_ ]/.test(k) || k.length < 7) return k;
  const best = [];   // best[i]: fewest words for k.slice(0, i)
  best[0] = [];
  for (let i = 1; i <= k.length; i++) for (const w of WA_WORDS) {
    if (i >= w.length && best[i - w.length] && k.slice(i - w.length, i) === w && (!best[i] || best[i].length > best[i - w.length].length + 1)) best[i] = best[i - w.length].concat(w);
  }
  return best[k.length] ? best[k.length].join(" ") : k;
}
function prettyKey(k) { return splitWords(k).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ").replace(/\s+/g, " ").trim().toLowerCase().replace(/^./, c => c.toUpperCase()); }
function articleParts(a) {
  const facts = []; const sections = [];
  if (a.subheading) facts.push(["", bbToText(a.subheading)]);
  for (const [k, v] of Object.entries(a)) {
    if (WA_SKIP.has(k) || WA_HIDE.has(k) || k.startsWith("_") || v == null || v === "" || /secret|gm/i.test(k)) continue;
    if (typeof v === "string") {
      const t = v.trim(); if (!t) continue;
      if (t.length <= 120 && !/\n/.test(t)) facts.push([prettyKey(k), bbToText(t)]);
      else sections.push([prettyKey(k), bbToHtml(t)]);
    } else if (typeof v === "number" && k !== "wordcount") facts.push([prettyKey(k), String(v)]);
    else if (typeof v === "object" && !Array.isArray(v) && v.title) facts.push([prettyKey(k), v.title]);
    else if (Array.isArray(v) && v.length && v.every(x => x && x.title)) facts.push([prettyKey(k), v.map(x => x.title).join(", ")]);
  }
  const body = a.content ? bbToHtml(a.content) : "";
  const cover = a.cover && typeof a.cover.url === "string" && /^https:\/\//.test(a.cover.url) ? a.cover.url : "";
  return { facts: facts.filter(f => f[1]), sections, body, cover, coverId: cover ? "" : coverId(a), excerpt: a.excerpt ? bbToText(a.excerpt) : "" };
}

/* ---------------- Search helpers ---------------- */
function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/* Scores how well a name matches what was typed: whole words, starts of words, and small typos. */
function matchScore(query, name) {
  const q = norm(query), n = norm(name);
  if (!q) return 1;
  if (n === q) return 100;
  if (n.startsWith(q)) return 90;
  if (n.includes(q)) return 80;
  const qw = q.split(" "), nw = n.split(" ");
  let score = 0;
  for (const w of qw) {
    let best = 0;
    for (const x of nw) {
      if (x === w) best = Math.max(best, 10);
      else if (x.startsWith(w)) best = Math.max(best, 8);
      else if (w.length >= 4 && lev(w, x.slice(0, w.length + 1)) <= 1) best = Math.max(best, 6);
      else if (w.length >= 6 && lev(w, x) <= 2) best = Math.max(best, 5);
    }
    if (!best) return 0;
    score += best;
  }
  return 40 + score / qw.length * 3;
}
function search(list, query, key, limit = 60) {
  if (!norm(query)) return list.slice(0, limit);
  return list.map(x => [matchScore(query, key(x)), x]).filter(p => p[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, limit).map(p => p[1]);
}
