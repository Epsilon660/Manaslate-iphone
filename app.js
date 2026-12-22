/* Manaslate screens. Data and math live in core.js. */
"use strict";

/* ---------------- What's new (newest first; add an entry every release) ---------------- */
const CHANGES = [
  { v: "1.2", notes: [
    "Codex: groups show tiles instead of plain lists, nations get their own pages with everything tied to them, and History has a timeline plus important documents.",
    "Nations show in their own map colors everywhere (Theme studio can turn that off). Ashkir Dominion is now dark red.",
    "Aethel item lists (like Items of Vel'Zheran) are split into separate items with their own AC, damage, cost and weight, grouped by type, and each can be added on its own.",
    "Every long list is grouped: spells by level (your class first), equipment by category, magic items by type.",
    "Attacks, spells and items are color coded by damage type and kind.",
    "Swipe an item left to delete it, with Undo for a few seconds. Lowering a count below 1 does the same.",
    "Spell slots: any tap spends one. When a level is empty, tap Refill.",
    "Effects: a short animation and sound when you attack, cast or heal. Turn either off in More.",
    "Game master tools: export the Codex list to check where every article landed.",
  ] },
  { v: "1.1", notes: [
    "Codex: browse by group (Places, People, Factions, Items, Magic and lore, History) instead of one long list.",
    "Places filter by nation, region and terrain, and filters combine. Sync reads every article once so this works offline too.",
    "Articles: names of other articles are tappable links, headings show as headings, and pictures show (once your game master updates the relay). World Anvil housekeeping fields are hidden.",
    "Add to inventory from Aethel lists only items.",
    "Themes for the nations of Vel'Zheran in their map colors, a darker Draven Empire, a Silver Moon theme, 7 new fonts and 9 new emblems.",
    "Arrange sheet: drag sections on the real sheet, make them full or half width or folded, and hide them.",
    "New character from a photo of a paper sheet, with a review screen to fix anything misread.",
  ] },
  { v: "1.0.1", notes: [
    "Aethel Codex now connects on its own: the campaign relay is built in, so players only paste their World Anvil token in More > World Anvil.",
  ] },
  { v: "1.0", notes: [
    "First release: full character sheet with automatic math, tap to roll for checks, saves, skills, attacks and spells.",
    "Inventory with coins, weight, equipped and attuned items, and charges.",
    "Spell slots, pact slots, short and long rests, hit dice, death saves, conditions and custom trackers.",
    "Codex: Aethel articles from World Anvil (only what you're allowed to see), saved for offline use, plus the free 5e rules reference.",
    "Theme studio: faction themes, your own colors, fonts, textures, sigils, portrait and sheet layout.",
    "Backup and restore, how-to guide and screen tips.",
  ] },
];

/* ---------------- Themes ---------------- */
const PRESETS = {
  glowstone: { name: "Glowstone", bg: "#0b1220", card: "#121c2e", accent: "#4fd6ff", accent2: "#8a7dff", texture: "glyphs", font: "serif", style: "solid", sigil: "crystal" },
  skyship: { name: "First Airship", bg: "#0a1018", card: "#121b29", accent: "#9fc8ff", accent2: "#f2f2f2", texture: "rails", font: "sans", style: "plate", sigil: "ship" },
  manarail: { name: "Manarail Brass", bg: "#12100c", card: "#1e1a13", accent: "#d4a64a", accent2: "#7fb8a4", texture: "rails", font: "engraved", style: "etched", sigil: "gear" },
  arcflame: { name: "Arcflame", bg: "#140d0a", card: "#221612", accent: "#ff8a3d", accent2: "#ffd166", texture: "embers", font: "serif", style: "plate", sigil: "flame" },
  blight: { name: "Blightvein", bg: "#0c0e0a", card: "#161a12", accent: "#9be14a", accent2: "#d0408f", texture: "veins", font: "mono", style: "solid", sigil: "leaf" },
  /* Nations of Vel'Zheran, colored like their borders on the campaign map. */
  draven: { name: "Draven Empire", bg: "#0c0811", card: "#181021", accent: "#8a4fd8", accent2: "#c9a24a", texture: "glyphs", font: "cinzel", style: "etched", sigil: "tower" },
  ashkir: { name: "Ashkir Dominion", bg: "#120607", card: "#210c0e", accent: "#b3242c", accent2: "#d8c7a8", minL: .42, texture: "embers", font: "pirata", style: "plate", sigil: "claw" },
  drenn: { name: "Free Cities of Drenn", bg: "#110f08", card: "#1f1b10", accent: "#e6c34a", accent2: "#7cc36a", texture: "circuit", font: "marcellus", style: "glass", sigil: "coin" },
  dovaryn: { name: "Principality of Dovaryn", bg: "#09100b", card: "#122017", accent: "#4fb36a", accent2: "#e5d08a", texture: "none", font: "uncial", style: "etched", sigil: "oath" },
  trenval: { name: "Republic of Trenval", bg: "#08101a", card: "#10202e", accent: "#4cb8ea", accent2: "#dfe9f2", texture: "none", font: "cormorant", style: "glass", sigil: "wave" },
  sapphire: { name: "Sapphire League", bg: "#0a0c18", card: "#141a2e", accent: "#5a86ee", accent2: "#c3b8f0", texture: "glyphs", font: "imfell", style: "solid", sigil: "gem" },
  compact: { name: "Eastward Compact", bg: "#0b0e10", card: "#161c20", accent: "#8fa6b8", accent2: "#4fc3b0", texture: "rails", font: "marcellus", style: "plate", sigil: "compass" },
  kaelidorr: { name: "Kaelidorr High Mage", bg: "#100c18", card: "#1b1529", accent: "#b58cff", accent2: "#e6d9ff", texture: "glyphs", font: "metamorphous", style: "glass", sigil: "rune" },
  silvermoon: { name: "Silver Moon", bg: "#080b16", card: "#121829", accent: "#c9d6ff", accent2: "#8fb0ff", texture: "stars", font: "cormorant", style: "glass", sigil: "moonstars" },
};
const NATION_THEMES = ["draven", "ashkir", "drenn", "dovaryn", "trenval", "sapphire", "compact", "kaelidorr"];
/* Bundled fonts (SIL Open Font License, in fonts/) plus the phone's own. */
const FONTS = {
  serif: ["Old book", '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif'],
  engraved: ["Engraved", '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif'],
  cinzel: ["Imperial", '"MS Cinzel", "Iowan Old Style", Georgia, serif'],
  uncial: ["Knightly", '"MS Uncial", "Iowan Old Style", Georgia, serif'],
  pirata: ["Dominion", '"MS Pirata", "Iowan Old Style", Georgia, serif'],
  marcellus: ["Guild hall", '"MS Marcellus", "Iowan Old Style", Georgia, serif'],
  cormorant: ["Moonlit", '"MS Cormorant", "Iowan Old Style", Georgia, serif'],
  imfell: ["Chronicle", '"MS Fell", "Iowan Old Style", Georgia, serif'],
  metamorphous: ["Arcane", '"MS Metamorphous", "Iowan Old Style", Georgia, serif'],
  sans: ["Clean", '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, system-ui, sans-serif'],
  mono: ["Glyphwork", 'ui-monospace, "SF Mono", Menlo, Consolas, "Roboto Mono", monospace'],
};
const STYLES = { solid: "Solid", glass: "Glass", etched: "Etched", plate: "Brass plate" };
function textureCss(name, accent) {
  const a = encodeURIComponent(accent);
  const svgs = {
    glyphs: `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='none' stroke='${a}' stroke-opacity='.07' stroke-width='1.2'><circle cx='30' cy='30' r='12'/><path d='M30 14v32M18 30h24M90 76l10 18H80zM84 22h14v14H84zM24 84l8 14 8-14z'/><circle cx='92' cy='30' r='3'/></g></svg>`,
    rails: `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><g stroke='${a}' stroke-opacity='.06' stroke-width='2'><path d='M0 60L60 0M-15 15L15 -15M45 75L75 45'/></g></svg>`,
    circuit: `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><g fill='none' stroke='${a}' stroke-opacity='.07' stroke-width='1.2'><path d='M0 20h30l10 10h30l10-10h20M20 100V70l10-10V40M70 100V80l10-10h20'/><circle cx='30' cy='40' r='3'/><circle cx='80' cy='70' r='3'/></g></svg>`,
    embers: `<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90'><g fill='${a}' fill-opacity='.09'><circle cx='10' cy='20' r='1.6'/><circle cx='60' cy='12' r='1'/><circle cx='40' cy='60' r='2'/><circle cx='80' cy='75' r='1.3'/><circle cx='22' cy='82' r='1'/></g></svg>`,
    stars: `<svg xmlns='http://www.w3.org/2000/svg' width='110' height='110'><g fill='${a}' fill-opacity='.12'><circle cx='12' cy='18' r='1.2'/><circle cx='70' cy='9' r='.8'/><circle cx='48' cy='52' r='1.5'/><circle cx='95' cy='60' r='1'/><circle cx='25' cy='90' r='.9'/><circle cx='80' cy='98' r='1.3'/></g></svg>`,
    veins: `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><g fill='none' stroke='${a}' stroke-opacity='.07' stroke-width='1.4'><path d='M0 30c30 10 40-20 70 0s40 30 70 10M20 140c10-30 40-40 30-70M100 140c-10-20 10-40 0-60'/></g></svg>`,
  };
  return svgs[name] ? `url("data:image/svg+xml,${svgs[name].replace(/</g, "%3C").replace(/>/g, "%3E").replace(/#/g, "%23")}")` : "none";
}
/* Colors: backgrounds are kept dark whatever the player picks (the app is always in dark mode). */
function hexToHsl(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return null;
  const n = parseInt(m[1], 16); let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  return [h, s, l];
}
function hslToHex(h, s, l) {
  const f = n => { const k = (n + h * 12) % 12; const a = s * Math.min(l, 1 - l); const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, "0"); };
  return "#" + f(0) + f(8) + f(4);
}
function darken(hex, maxL) { const h = hexToHsl(hex); if (!h) return null; return hslToHex(h[0], Math.min(h[1], .6), Math.min(h[2], maxL)); }
function brighten(hex, minL) { const h = hexToHsl(hex); if (!h) return null; return hslToHex(h[0], h[1], Math.max(h[2], minL)); }
function lift(hex, by) { const h = hexToHsl(hex); if (!h) return hex; return hslToHex(h[0], h[1], Math.min(h[2] + by, .2)); }

function currentTheme() {
  const c = State.char;
  const t = (c && c.theme) || State.settings.globalTheme || { preset: "glowstone" };
  const base = PRESETS[t.preset] || PRESETS.glowstone;
  // Themes picked before 1.2 kept the old orange Ashkir colors; move them to the dark red.
  if (t.preset === "ashkir" && /^#e8562e$/i.test(t.accent || "")) Object.assign(t, { accent: base.accent, bg: base.bg, card: base.card, minL: base.minL });
  return Object.assign({ radius: 14, glow: 35, density: "comfortable", sigil: "eye", motto: "" }, base, t);
}
function applyTheme() {
  const t = currentTheme(); const r = document.documentElement.style;
  const bg = darken(t.bg, .1) || "#0b1220"; const card = darken(t.card, .16) || lift(bg, .05);
  const accent = brighten(t.accent, t.minL || .5) || "#4fd6ff"; const accent2 = brighten(t.accent2, .5) || "#8a7dff";
  r.setProperty("--bg", bg); r.setProperty("--card", card); r.setProperty("--card2", lift(card, .035));
  r.setProperty("--line", lift(card, .09)); r.setProperty("--accent", accent); r.setProperty("--accent2", accent2);
  const al = hexToHsl(accent)[2]; r.setProperty("--on-accent", al > .6 ? "#0a0c10" : "#ffffff");
  r.setProperty("--font", (FONTS[t.font] || FONTS.serif)[1]);
  r.setProperty("--radius", clamp(int(t.radius, 14), 0, 26) + "px");
  r.setProperty("--glow", String(clamp(int(t.glow, 35), 0, 100) / 100));
  r.setProperty("--texture", textureCss(t.texture, accent));
  document.body.className = ["style-" + (t.style || "solid"), ["engraved", "cinzel"].includes(t.font) ? "engraved" : "", t.density === "compact" ? "compact" : ""].join(" ");
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = bg;
}

const SIGILS = {
  eye: '<circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-4-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-3 5-3 8 0 4 3 7 7 7z"/>',
  gear: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  crystal: '<path d="M12 2l6 7-6 13-6-13z"/><path d="M6 9h12M12 2v20"/>',
  crown: '<path d="M3 18h18L19 7l-4 4-3-6-3 6-4-4z"/>',
  ship: '<path d="M3 14h18l-3 5H6z"/><path d="M12 14V3M12 4l7 8h-7M12 6l-5 6h5"/>',
  rune: '<path d="M7 3v18M7 8l9-5M7 13l9 5M17 3v6"/>',
  sword: '<path d="M14 3h7v7L9 22l-3-3-3 3M6 15l3 3"/>',
  moon: '<path d="M20 15A9 9 0 1 1 9 4a7 7 0 0 0 11 11z"/>',
  shield: '<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/><path d="M12 7v10M8 11h8"/>',
  leaf: '<path d="M5 19c0-9 6-15 15-15 0 9-6 15-15 15zM5 19l9-9"/>',
  star: '<path d="M12 2l3 7 7 .6-5.4 4.6 1.7 7L12 17.4 5.7 21.2l1.7-7L2 9.6 9 9z"/>',
  tower: '<path d="M7 22V9l-2-2V3h3v2h2V3h4v2h2V3h3v4l-2 2v13z"/><path d="M10 22v-5a2 2 0 0 1 4 0v5M12 10v3"/>',
  claw: '<path d="M5 21c2-6 1-11-1-16M10 21c1-6 1-12-1-18M15 21c0-6 1-11 3-16M19 21c-1-4 0-7 2-10"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><path d="M12 8.5v7M10 10.5h3a1.5 1.5 0 0 1 0 3h-3"/>',
  oath: '<path d="M12 2v14M9 5h6M12 16l-2 3h4z"/><path d="M4 14c2 4 5 6 8 6s6-2 8-6"/><path d="M5 9h3M16 9h3"/>',
  wave: '<path d="M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1M2 19c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18M15 3l-3 18"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
  moonstars: '<path d="M16 19a8 8 0 1 1 0-14 6.5 6.5 0 0 0 0 14z"/><path d="M19 7l.6 1.4L21 9l-1.4.6L19 11l-.6-1.4L17 9l1.4-.6zM20 14l.4.9.9.4-.9.4-.4.9-.4-.9-.9-.4.9-.4z"/>',
  scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2V4z"/><path d="M6 4a2 2 0 0 0-2 2v2h2M10 9h6M10 13h6"/>',
  mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5l1.5 1.5 1.5-1.5"/>',
};
const sigilSvg = k => `<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">${SIGILS[k] || SIGILS.eye}</svg>`;

/* ---------------- Tips (first visit per screen) ---------------- */
const TIPS = {
  sheet: ["Your character sheet", ["Tap any ability, save or skill to roll it.", "Use the HP buttons for damage and healing; temporary HP is used up first.", "The pencil at the top edits your character. More > Theme studio makes the sheet your own."]],
  actions: ["Actions and spells", ["Tap the to-hit number to roll the attack and its damage together. A natural 20 doubles the damage dice.", "Tap a row of spell slots to spend one. When a level is empty, tap Refill.", "Short and long rests reset slots, trackers and hit dice for you."]],
  gear: ["Your gear", ["Add items from the rules, from the Aethel Codex, or make your own.", "Equipped armor and shields set your AC automatically.", "Tap an item for details, charges, and turning it into an attack.", "Swipe an item left to delete it. Undo shows for a few seconds."]],
  codex: ["The Aethel Codex", ["Everything here comes from the campaign's World Anvil, using your own World Anvil token, so you only see what you've been shown.", "Tap a nation for everything tied to it, or pick a group like Places or People, then tap filters to narrow it down. Filters combine: a nation plus Mountains shows that nation's ranges.", "Underlined names in an article open that article. Switch to Rules for spells, items and conditions."]],
  more: ["More", ["Switch or add characters, change the theme, connect World Anvil and back up your data here."]],
  theme: ["Theme studio", ["Pick a faction look or set every color yourself.", "Apply it to this character only, or make it the default for all.", "Nations of Vel'Zheran use the colors of their borders on the campaign map.", "Arrange sheet (More, or the bottom of the Sheet) lets you drag, size and hide sections."]],
  dice: ["Dice", ["Tap dice to build a roll, or type one like 2d6+3 or 4d6kh3.", "Advantage and disadvantage stay on until you change them."]],
};

/* ---------------- Tiny UI helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
function toast(msg, ms = 2400) {
  const t = $("#toast"); t.textContent = msg; t.classList.remove("undo"); t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), ms);
}
/* A toast with an Undo button, up for a few seconds. */
function undoToast(msg, undo, ms = 4500) {
  const t = $("#toast"); t.innerHTML = `<span>${esc(msg)}</span><button class="btn sm" id="undoBtn">Undo</button>`; t.classList.add("show", "undo");
  $("#undoBtn", t).onclick = () => { t.classList.remove("show", "undo"); clearTimeout(toast._t); undo(); toast("Undone."); };
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show", "undo"), ms);
}
function buzz(ms = 12) { if (State.settings.haptics && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* ignore */ } }
const ICON = {
  sheet: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7M9 8h3"/>',
  actions: '<path d="M14.5 3.5l6 6-11 11H3.5v-6z"/><path d="M12 6l6 6"/>',
  gear: '<path d="M4 8h16l-1.5 12h-13z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  codex: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h4z"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  d20: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 2l-5 9h10zM7 11l-4-4M17 11l4-4M7 11l5 11 5-11M3 17l4-6M21 17l-4-6"/>',
  edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pin: '<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  sync: '<path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5"/><path d="M18 3v4h-4M6 21v-4h4"/>',
};
const svg = k => `<svg viewBox="0 0 24 24">${ICON[k]}</svg>`;
let currentTab = "sheet";
let editMode = false;

/* ---------------- Sheets (bottom panels) ---------------- */
const sheetStack = [];
function openSheet(title, body, opts = {}) {
  const layer = $("#layer");
  const scrim = document.createElement("div"); scrim.className = "scrim";
  const sh = document.createElement("div"); sh.className = "sheet"; sh.setAttribute("role", "dialog");
  sh.innerHTML = `<div class="sh"><h3>${esc(title)}</h3><button class="iconbtn" data-close aria-label="Close">${svg("close")}</button></div>
    <div class="sb">${body}</div>${opts.footer ? `<div class="sf">${opts.footer}</div>` : ""}`;
  layer.append(scrim, sh);
  const entry = { scrim, sh, onClose: opts.onClose };
  sheetStack.push(entry);
  const close = () => closeSheet(entry);
  scrim.addEventListener("click", close);
  $("[data-close]", sh).addEventListener("click", close);
  requestAnimationFrame(() => { scrim.classList.add("open"); sh.classList.add("open"); });
  if (opts.mount) opts.mount(sh, close);
  return { el: sh, close };
}
function closeSheet(entry) {
  entry = entry || sheetStack[sheetStack.length - 1]; if (!entry) return;
  const i = sheetStack.indexOf(entry); if (i >= 0) sheetStack.splice(i, 1);
  entry.sh.classList.remove("open"); entry.scrim.classList.remove("open");
  setTimeout(() => { entry.sh.remove(); entry.scrim.remove(); }, 220);
  if (entry.onClose) entry.onClose();
}
function closeAllSheets() { while (sheetStack.length) closeSheet(); }
function confirmBox(title, text, yes = "Yes", danger = false) {
  return new Promise(res => {
    let done = false;
    const s = openSheet(title, `<p class="prose">${text}</p>`, {
      footer: `<button class="btn" data-no>Cancel</button><button class="btn ${danger ? "danger" : "primary"}" data-yes>${esc(yes)}</button>`,
      onClose: () => { if (!done) res(false); },
      mount: (el, close) => {
        $("[data-no]", el).onclick = () => close();
        $("[data-yes]", el).onclick = () => { done = true; res(true); close(); };
      },
    });
    return s;
  });
}
function askNumber(title, label, value, cb) {
  openSheet(title, `<label class="f">${esc(label)}</label><input id="askn" inputmode="numeric" value="${esc(value)}">`, {
    footer: `<button class="btn" data-no>Cancel</button><button class="btn primary" data-yes>Save</button>`,
    mount: (el, close) => {
      const i = $("#askn", el); setTimeout(() => { i.focus(); i.select(); }, 250);
      const go = () => { cb(i.value); close(); };
      $("[data-no]", el).onclick = close; $("[data-yes]", el).onclick = go;
      i.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    },
  });
}

/* ---------------- Rolling ---------------- */
function rollMode() { return State.settings.rollMode || "normal"; }
function logRoll(label, r) {
  State.log.unshift({ t: Date.now(), label, total: r.total, detail: describeRoll(r), crit: r.nat20, fumble: r.nat1, who: State.char ? State.char.name : "" });
  State.log = State.log.slice(0, 80); saveLog();
}
/* One roll, or an attack (to-hit plus damage, doubled dice on a natural 20). */
function withExhaustion(expr, label) {
  const pen = exhaustionPenalty(State.char);
  return pen ? [expr + "-" + pen, label + ` (exhaustion \u2212${pen})`] : [expr, label];
}
function doRoll(label, expr, opts = {}) {
  if (opts.d20) [expr, label] = withExhaustion(expr, label);
  const r = rollExpr(expr, { mode: opts.d20 ? rollMode() : "" });
  if (!r) { toast("That roll doesn't look right: " + expr); return null; }
  logRoll(label, r); buzz();
  showRoll(label, [{ k: opts.kind || "", r, d20: opts.d20 }]);
  if (opts.fx) FX.play(opts.fx); else if (opts.d20 && r.nat20) FX.play("crit");
  return r;
}
function doAttack(label, hitExpr, dmgExpr, dmgType, fxKind) {
  [hitExpr, label] = withExhaustion(hitExpr, label);
  const hit = rollExpr(hitExpr, { mode: rollMode() });
  const parts = [{ k: "To hit", r: hit, d20: true }];
  logRoll(label + " (to hit)", hit);
  if (dmgExpr) {
    const dmg = rollExpr(dmgExpr, { crit: hit.nat20 });
    if (dmg) { parts.push({ k: "Damage" + (dmgType ? " (" + dmgType.toLowerCase() + ")" : "") + (hit.nat20 ? ", critical" : ""), r: dmg }); logRoll(label + " (damage)", dmg); }
  }
  buzz(hit.nat20 ? 40 : 12);
  showRoll(label, parts);
  const kind = fxKind || dmgType || "magic";
  FX.play(hit.nat20 ? "crit" : kind, { big: hit.nat20 });
  if (hit.nat20) setTimeout(() => FX.play(kind, { big: true }), 350);
}
function showRoll(label, parts) {
  const el = $("#roll");
  el.innerHTML = `<div class="lbl">${esc(label)}${parts[0].r.mode ? `<span class="tag">${parts[0].r.mode === "adv" ? "advantage" : "disadvantage"}</span>` : ""}</div>
    <div class="res">${parts.map(p => {
      const cls = p.d20 && p.r.nat20 ? "crit" : p.d20 && p.r.nat1 ? "fumble" : "";
      return `<div class="part">${p.k ? `<div class="k">${esc(p.k)}</div>` : ""}<div class="tot spin ${cls}">${p.r.total}</div>
        <div class="bd">${esc(describeRoll(p.r))}${p.d20 && p.r.nat20 ? " &middot; natural 20" : ""}${p.d20 && p.r.nat1 ? " &middot; natural 1" : ""}</div></div>`;
    }).join("")}</div>`;
  el.classList.add("show");
  clearTimeout(showRoll._t); showRoll._t = setTimeout(() => el.classList.remove("show"), 7000);
}

/* ---------------- Boot ---------------- */
async function boot() {
  await loadAll();
  await Codex.load().catch(() => {});
  takeJoinLink();
  applyTheme();
  renderTabs();
  render();
  window.addEventListener("hashchange", () => { if (takeJoinLink()) render(); });
  $("#diceFab").onclick = openDice;
  $("#roll").onclick = () => $("#roll").classList.remove("show");
  window.onAndroidBack = () => { if (sheetStack.length) { closeSheet(); return true; } if (currentTab !== "sheet") { go("sheet"); return true; } return false; };
  if (!State.chars.length) welcome();
  else showWhatsNew();
  document.addEventListener("visibilitychange", () => { if (document.hidden) saveNow(); });
}
/* A game master's invite link carries the relay address: ...#relay=https://... */
function takeJoinLink() {
  const m = /[#&]relay=([^&]+)/.exec(location.hash);
  if (!m) return false;
  const url = decodeURIComponent(m[1]);
  history.replaceState(null, "", location.pathname + location.search);
  if (!/^https:\/\/[^\s/]+/.test(url)) return false;
  State.settings.relay = url.replace(/\/+$/, ""); saveSettings();
  toast("Connected to the campaign relay. Add your World Anvil token in More.", 4000);
  return true;
}
function showWhatsNew() {
  const s = State.settings;
  if (!s.seenVersion) { s.seenVersion = APP_VERSION; saveSettings(); return; }
  if (s.seenVersion === APP_VERSION) return;
  const missed = CHANGES.filter(c => cmpVer(c.v, s.seenVersion) > 0);
  s.seenVersion = APP_VERSION; saveSettings();
  if (missed.length) openSheet("What's new", changesHtml(missed));
}
function cmpVer(a, b) {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
  return 0;
}
const changesHtml = list => list.map(c => `<div class="card"><h2>Version ${esc(c.v)}</h2><ul class="prose" style="margin:0;padding-left:20px">${c.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>`).join("");

function welcome() {
  State.settings.seenVersion = APP_VERSION;
  openSheet("Welcome to Manaslate", `
    <div class="center" style="margin:6px 0 14px"><div class="portrait" style="margin:0 auto;width:84px;height:84px">${sigilSvg("crystal")}</div></div>
    <p class="prose">Your Aethel companion: a character sheet that does the math, tap to roll dice, your inventory and spells, and the campaign's World Anvil Codex in your pocket.</p>
    <p class="prose mute small">Everything stays on this phone. Back it up from More when you've built your character.</p>
    <label class="f">Character name</label><input id="wName" placeholder="e.g. Vessa Arcwright">
    <div class="grid2"><div><label class="f">Class</label><select id="wClass">${classOptions("Fighter")}<option value="">Other (type it later)</option></select></div>
    <div><label class="f">Level</label><input id="wLevel" inputmode="numeric" value="1"></div></div>
    <label class="f">Ancestry</label><input id="wAnc" placeholder="Human, elf, something from Aethel...">`, {
    footer: `<button class="btn" data-restore>Restore a backup</button><button class="btn primary" data-go>Create character</button>`,
    mount: (el, close) => {
      $("[data-go]", el).onclick = () => {
        const c = newCharacter($("#wName", el).value.trim() || "New adventurer");
        const cls = $("#wClass", el).value; const lv = clamp(int($("#wLevel", el).value, 1), 1, 20);
        c.classes = [classEntry(cls || "Adventurer", lv)]; c.ancestry = $("#wAnc", el).value.trim();
        applyClassSaves(c); c.hp.max = c.hp.cur = startingHp(c);
        State.chars.push(c); State.activeId = c.id; State.settings.welcomed = true; saveNow();
        close(); applyTheme(); render();
        toast("Tap the pencil to fill in abilities and skills.", 3500);
      };
      $("[data-restore]", el).onclick = () => { close(); restoreBackup(); };
    },
  });
}
function classOptions(sel) { return Object.keys(CLASSES).map(k => `<option ${k === sel ? "selected" : ""}>${k}</option>`).join(""); }
function classEntry(name, level) {
  const p = CLASSES[name];
  return { name, level, sub: "", hd: p ? p.hd : 8, caster: p ? p.caster : "none", ab: p && p.ab ? p.ab : "" };
}
function applyClassSaves(c) {
  const p = CLASSES[c.classes[0] && c.classes[0].name];
  if (p) { c.saveProf = {}; for (const s of p.saves) c.saveProf[s] = true; }
}
function startingHp(c) {
  let hp = 0;
  c.classes.forEach((k, i) => { const d = int(k.hd, 8); const lv = clamp(int(k.level, 1), 1, 20);
    hp += (i === 0 ? d : d / 2 + 1) + (lv - 1) * (d / 2 + 1) + lv * abMod(c, "con"); });
  return Math.max(1, Math.round(hp));
}

/* ---------------- Main render ---------------- */
function renderTabs() {
  const tabs = [["sheet", "Sheet"], ["actions", "Actions"], ["gear", "Gear"], ["codex", "Codex"], ["more", "More"]];
  $("#tabs").innerHTML = tabs.map(([k, l]) => `<button data-tab="${k}" class="${k === currentTab ? "on" : ""}">${svg(k)}<span>${l}</span></button>`).join("");
  $$("#tabs button").forEach(b => (b.onclick = () => go(b.dataset.tab)));
  $("#diceFab").innerHTML = svg("d20");
}
function go(tab) { currentTab = tab; editMode = false; if (tab !== "sheet") layoutEdit = false; window.scrollTo(0, 0); renderTabs(); render(); }
function render() {
  const c = State.char;
  const main = $("#main");
  $("#install").classList.toggle("hide", IS_STANDALONE);
  if (!c && currentTab !== "more" && currentTab !== "codex") {
    $("#hero").innerHTML = "";
    main.innerHTML = `<div class="empty">${sigilSvg("crystal")}<p>No character yet.</p><button class="btn primary" data-act="newChar">Create a character</button></div>`;
    return;
  }
  renderHero();
  const fn = { sheet: renderSheet, actions: renderActions, gear: renderGear, codex: renderCodex, more: renderMore }[currentTab];
  // Sideways chip rows keep their place when the screen redraws.
  const sx = $$(".scrollx", main).map(x => x.scrollLeft);
  main.innerHTML = tipHtml(currentTab) + fn();
  $$(".scrollx", main).forEach((x, i) => { if (sx[i]) x.scrollLeft = sx[i]; });
  if (currentTab === "codex") mountCodex();
  if (currentTab === "sheet" && layoutEdit) mountLayoutEdit();
  if (currentTab === "gear") mountGearSwipe();
}
function renderHero() {
  const c = State.char; const t = currentTheme();
  if (!c) { $("#hero").innerHTML = `<div class="who"><h1>Manaslate</h1><div class="sub">Your Aethel companion</div></div>`; return; }
  const cls = c.classes.map(k => `${k.name}${k.sub ? " (" + k.sub + ")" : ""} ${k.level}`).join(" / ");
  $("#hero").innerHTML = `<button class="portrait" data-act="portrait" aria-label="Portrait">${c.portrait ? `<img src="${esc(c.portrait)}" alt="">` : sigilSvg(t.sigil)}</button>
    <div class="who"><h1>${esc(c.name)}</h1><div class="sub">${esc([c.ancestry, cls].filter(Boolean).join(" \u00b7 "))}</div>${t.motto ? `<div class="motto">${esc(t.motto)}</div>` : ""}</div>
    <button class="iconbtn" data-act="editChar" aria-label="Edit character">${svg("edit")}</button>`;
}
function tipHtml(key) {
  const s = State.settings;
  if (s.tipsOff || s.tipsSeen[key] || !TIPS[key]) return "";
  const [title, lines] = TIPS[key];
  return `<div class="card tip"><h2>${esc(title)}</h2><ul>${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
    <div class="btnrow"><button class="btn sm primary" data-act="tipOk" data-k="${key}">Got it</button><button class="btn sm ghost" data-act="tipsOff">Don't show tips again</button></div></div>`;
}

/* ---------------- Sheet tab ---------------- */
const SECTIONS = [["vitals", "Vitals"], ["pins", "Quick bar"], ["abilities", "Abilities"], ["saves", "Saving throws"], ["skills", "Skills"],
  ["conditions", "Conditions"], ["trackers", "Trackers"], ["senses", "Senses and proficiencies"], ["features", "Features and traits"], ["story", "Story and personality"], ["notes", "Notes"]];
/* Sizes a section can take on the sheet: whole row, half a row (two side by side), or folded to its title. */
const SIZES = [["full", "Full"], ["half", "Half"], ["fold", "Folded"]];
const DEFAULT_SIZE = { vitals: "full", pins: "full", abilities: "full", saves: "full", skills: "full", conditions: "full", trackers: "full", senses: "full", features: "full", story: "full", notes: "full" };
let layoutEdit = false; const unfolded = new Set();
function sheetLayout() {
  const c = State.char; const l = (c && c.layout) || State.settings.globalLayout || {};
  const order = (l.order || []).filter(k => SECTIONS.some(s => s[0] === k));
  for (const [k] of SECTIONS) if (!order.includes(k)) order.push(k);
  return { order, hidden: Object.assign({}, l.hidden || {}), size: Object.assign({}, DEFAULT_SIZE, l.size || {}) };
}
function saveLayout(L) { const c = State.char; const l = { order: L.order, hidden: L.hidden, size: L.size }; if (c) c.layout = l; else State.settings.globalLayout = l; saveNow(); }
function renderSheet() {
  const c = State.char; const L = sheetLayout();
  let out = backupDue() ? `<div class="card nudge"><h2>Back up your characters</h2><p class="small" style="margin:0">Your sheet only lives on this phone. ${IS_ANDROID ? "" : "Deleting the Home Screen icon erases it. "}A backup takes a few seconds.</p>
    <div class="btnrow"><button class="btn sm primary" data-act="backup">Back up now</button><button class="btn sm ghost" data-act="backupLater">Later</button></div></div>` : "";
  const parts = { vitals: vitalsHtml, pins: pinsHtml, abilities: abilitiesHtml, saves: savesHtml, skills: skillsHtml, conditions: conditionsHtml, trackers: trackersHtml, senses: sensesHtml, story: storyHtml, features: () => textSection("features", "Features and traits", "Class features, feats, ancestry traits, glyph bonds..."), notes: () => textSection("notes", "Notes", "Allies, debts, rumors from the manarail...") };
  if (layoutEdit) out = `<div class="card editbar"><h2>Arrange your sheet</h2><p class="small" style="margin:0 0 8px">Drag the <b>\u2630</b> handle to move a section. Pick Full, Half or Folded to size it, and the eye to hide or show it.</p>
    <div class="btnrow"><button class="btn sm" data-act="layoutReset">Reset</button><button class="btn sm primary" data-act="layoutDone">Done</button></div></div>`;
  out += `<div class="sheetgrid${layoutEdit ? " editing" : ""}">`;
  for (const k of L.order) {
    if (!parts[k] || (L.hidden[k] && !layoutEdit)) continue;
    const size = L.size[k] || "full"; const title = SECTIONS.find(x => x[0] === k)[1];
    const folded = size === "fold" && !unfolded.has(k) && !layoutEdit;
    const inner = folded ? `<button class="card foldcard" data-act="unfold" data-k="${k}"><h2>${esc(title)} <small class="grow"></small><small>Tap to open</small></h2></button>` : parts[k](c);
    const tools = layoutEdit ? `<div class="tiletools"><button class="handle" data-drag="${k}" aria-label="Move ${esc(title)}">\u2630</button><b class="grow">${esc(title)}</b>
      ${SIZES.map(([z, l]) => `<button class="szbtn ${size === z ? "on" : ""}" data-act="tileSize" data-k="${k}" data-z="${z}">${l}</button>`).join("")}
      <button class="szbtn eye ${L.hidden[k] ? "" : "on"}" data-act="tileHide" data-k="${k}" aria-label="${L.hidden[k] ? "Show" : "Hide"} ${esc(title)}">${L.hidden[k] ? "Hidden" : "Shown"}</button></div>` : "";
    out += `<div class="tile size-${layoutEdit && size === "fold" ? "full" : size}${L.hidden[k] ? " off" : ""}" data-sec="${k}">${tools}<div class="tilebody">${inner}</div></div>`;
  }
  out += `</div>`;
  if (!layoutEdit) out += `<div class="btnrow" style="justify-content:center;margin-top:4px"><button class="btn sm ghost" data-act="layout">Arrange sheet</button></div>`;
  return out;
}
/* Dragging a section by its handle: the tile follows the finger and the others make room. */
function mountLayoutEdit() {
  const grid = $(".sheetgrid.editing"); if (!grid) return;
  grid.addEventListener("pointerdown", e => {
    const h = e.target.closest("[data-drag]"); if (!h) return;
    e.preventDefault();
    const tile = h.closest(".tile"); const r0 = tile.getBoundingClientRect();
    const ph = document.createElement("div"); ph.className = tile.className + " ph"; ph.style.height = r0.height + "px";
    tile.after(ph); tile.classList.add("dragging");
    Object.assign(tile.style, { position: "fixed", left: r0.left + "px", top: r0.top + "px", width: r0.width + "px", zIndex: 60, pointerEvents: "none" });
    const dy0 = e.clientY - r0.top; const dx0 = e.clientX - r0.left; let lastY = e.clientY; let scroller = 0;
    const move = ev => {
      lastY = ev.clientY;
      tile.style.top = (ev.clientY - dy0) + "px"; tile.style.left = (ev.clientX - dx0) + "px";
      const over = document.elementFromPoint(ev.clientX, ev.clientY); const t = over && over.closest(".sheetgrid .tile:not(.dragging):not(.ph)");
      if (t) { const r = t.getBoundingClientRect(); const after = t.classList.contains("size-half") ? ev.clientX > r.left + r.width / 2 : ev.clientY > r.top + r.height / 2; after ? t.after(ph) : t.before(ph); }
    };
    const edge = () => { const H = window.innerHeight; const v = lastY < 90 ? -12 : lastY > H - 150 ? 12 : 0; if (v) window.scrollBy(0, v); scroller = requestAnimationFrame(edge); };
    scroller = requestAnimationFrame(edge);
    const up = () => {
      cancelAnimationFrame(scroller);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      ph.replaceWith(tile); tile.removeAttribute("style"); tile.classList.remove("dragging");
      const L = sheetLayout(); L.order = $$(".sheetgrid .tile", document).map(x => x.dataset.sec); saveLayout(L); buzz();
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  });
}
function vitalsHtml(c) {
  const hp = c.hp; const pct = clamp(hp.max ? (hp.cur / hp.max) * 100 : 0, 0, 100);
  const hd = hitDice(c);
  const dying = hp.cur <= 0;
  return `<div class="card"><div class="vitals">
    <div class="stat hpbox"><div class="hpmain"><div class="k">Hit points</div><button class="v" style="background:none;border:0;padding:0" data-act="hpSet">${hp.cur}<span class="mute" style="font-size:1rem"> / ${hp.max}</span></button>
      ${hp.temp ? `<div class="small" style="color:var(--accent2)">+${hp.temp} temp</div>` : ""}</div>
      <div class="hpbar"><i class="${pct < 34 ? "low" : ""}" style="width:${pct}%"></i></div>
      <div class="hpbtns"><button class="btn danger" data-act="hpDmg">Damage</button><button class="btn" data-act="hpHeal">Heal</button><button class="btn" data-act="hpTemp">Temp</button></div></div>
    <div class="stat"><div class="k">AC</div><div class="v">${armorClass(c)}</div></div>
    <button class="stat" data-act="rollInit"><div class="k">Initiative</div><div class="v">${sgn(initiative(c))}</div></button>
    <div class="stat"><div class="k">Speed</div><div class="v" style="font-size:1.15rem;padding:5px 0">${esc(c.speed || "30 ft")}</div></div>
    <div class="stat"><div class="k">Prof. bonus</div><div class="v">${sgn(profBonus(c))}</div></div></div>
    <div class="vitals2">
      <button class="stat" data-act="inspire"><div class="k">Inspiration</div><div class="v" style="color:${c.inspiration ? "var(--accent)" : "var(--mute)"}">${c.inspiration ? "\u2605" : "\u2606"}</div></button>
      <button class="stat" data-act="hitDice"><div class="k">Hit dice</div><div class="v" style="font-size:1rem;padding:6px 0">${Object.entries(hd).map(([d, v]) => `${v.max - v.used}d${d}`).join(" ")}</div></button>
      <button class="stat" data-act="exhaust"><div class="k">Exhaustion</div><div class="v" style="color:${c.exhaustion ? "var(--warn)" : "var(--mute)"}">${c.exhaustion}</div></button>
      <button class="stat" data-act="rest"><div class="k">Rest</div><div class="v" style="font-size:1rem;padding:6px 0">Take one</div></button>
    </div>
    ${dying || c.death.s || c.death.f ? `<div style="margin-top:12px"><div class="row"><b class="grow">Death saves</b><button class="rollbtn" data-act="deathRoll">Roll</button></div>
      <div class="row" style="margin-top:6px"><span class="small mute" style="width:64px">Success</span>${[1, 2, 3].map(i => `<button class="pip ${c.death.s >= i ? "on" : ""}" data-act="death" data-k="s" data-i="${i}"></button>`).join("")}</div>
      <div class="row"><span class="small mute" style="width:64px">Failure</span>${[1, 2, 3].map(i => `<button class="pip bad ${c.death.f >= i ? "on" : ""}" data-act="death" data-k="f" data-i="${i}"></button>`).join("")}</div></div>` : ""}
  </div>`;
}
function pinsHtml(c) {
  const pins = c.pins.map(p => pinData(c, p)).filter(Boolean);
  if (!pins.length) return `<div class="card"><h2>Quick bar</h2><p class="small mute" style="margin:0">Pin attacks, spells, items and trackers here for one-tap use. Look for the pin in their details.</p></div>`;
  return `<div class="card"><h2>Quick bar</h2><div class="pins">${pins.map(p => `<button class="pin" data-act="usePin" data-k="${p.type}" data-id="${p.id}"><b>${esc(p.title)}</b><span>${esc(p.sub)}</span></button>`).join("")}</div></div>`;
}
function pinData(c, p) {
  if (p.type === "attack") { const a = c.attacks.find(x => x.id === p.id); return a && { ...p, title: a.name, sub: `${sgn(attackHit(c, a))} \u00b7 ${attackDamageExpr(c, a) || "no damage"}` }; }
  if (p.type === "spell") { const s = c.spells.list.find(x => x.id === p.id); return s && { ...p, title: s.name, sub: s.level ? `Level ${s.level}` : "Cantrip" }; }
  if (p.type === "item") { const i = c.items.find(x => x.id === p.id); return i && { ...p, title: i.name, sub: i.charges && i.charges.max ? `${i.charges.cur}/${i.charges.max} charges` : `x${i.qty}` }; }
  if (p.type === "tracker") { const t = c.trackers.find(x => x.id === p.id); return t && { ...p, title: t.name, sub: `${t.cur}/${t.max}` }; }
  return null;
}
function abilitiesHtml(c) {
  return `<div class="card"><h2>Abilities <small class="grow"></small><small>tap to roll a check</small></h2><div class="abilities">${ABILITIES.map(([k, n]) =>
    `<button class="ab" data-act="rollAb" data-k="${k}"><div class="n">${n.slice(0, 3)}</div><div class="m">${sgn(mod(c.abilities[k]))}</div><div class="s">${c.abilities[k]}</div></button>`).join("")}</div></div>`;
}
function savesHtml(c) {
  return `<div class="card"><h2>Saving throws</h2><div class="cols2">${ABILITIES.map(([k, n]) =>
    `<button class="li" data-act="rollSave" data-k="${k}"><span class="prof ${c.saveProf[k] ? "p1" : ""}"></span><span class="t">${n}</span><span class="val">${sgn(saveBonus(c, k))}</span></button>`).join("")}</div></div>`;
}
function skillsHtml(c) {
  return `<div class="card"><h2>Skills</h2><div class="cols2 skills">${SKILLS.map(([k, n, ab]) =>
    `<button class="li" data-act="rollSkill" data-k="${k}"><span class="prof p${int(c.skills[k], 0)}"></span><span class="t">${n} <span class="mute small" style="display:inline">${ab}</span></span><span class="val">${sgn(skillBonus(c, k))}</span></button>`).join("")}</div></div>`;
}
function conditionsHtml(c) {
  const names = (window.SRD ? SRD.conditions.map(x => x.n) : []).filter(n => n !== "Exhaustion");
  const custom = c.conditions.filter(n => !names.includes(n));
  return `<div class="card"><h2>Conditions <small class="grow"></small><button class="btn sm ghost" data-act="condInfo">What do they do?</button></h2><div class="chips">${[...names, ...custom].map(n =>
    `<button class="chip ${c.conditions.includes(n) ? "on" : ""}" data-act="cond" data-k="${esc(n)}">${esc(n)}</button>`).join("")}<button class="chip" data-act="condAdd">+ Other</button></div></div>`;
}
function trackersHtml(c) {
  return `<div class="card"><h2>Trackers <small class="grow"></small><button class="btn sm" data-act="trackAdd">${svg("plus").replace("<svg", '<svg width="16" height="16" style="stroke:currentColor;fill:none;stroke-width:2"')} Add</button></h2>
    ${c.trackers.length ? `<div class="list">${c.trackers.map(t => `<div class="li"><button class="t" style="background:none;border:0;text-align:left;padding:0" data-act="trackEdit" data-id="${t.id}"><b>${esc(t.name)}</b><span class="mute">${{ short: "Resets on a short rest", long: "Resets on a long rest", none: "Doesn't reset" }[t.reset] || ""}</span></button>
      <div class="counter"><button class="btn" data-act="track" data-id="${t.id}" data-d="-1">\u2212</button><span class="v">${t.cur}/${t.max}</span><button class="btn" data-act="track" data-id="${t.id}" data-d="1">+</button></div></div>`).join("")}</div>`
      : `<p class="small mute" style="margin:0">Count anything with uses: rage, ki, glowstone charges, bardic inspiration.</p>`}</div>`;
}
function sensesHtml(c) {
  return `<div class="card"><h2>Senses and proficiencies</h2><div class="grid3">
    <div class="stat"><div class="k">Passive perception</div><div class="v">${passive(c, "perception")}</div></div>
    <div class="stat"><div class="k">Passive insight</div><div class="v">${passive(c, "insight")}</div></div>
    <div class="stat"><div class="k">Passive investigation</div><div class="v">${passive(c, "investigation")}</div></div></div>
    <label class="f">Senses</label><input data-k="senses" value="${esc(c.senses)}" placeholder="Darkvision 60 ft">
    <label class="f">Armor, weapons and tools</label><textarea data-k="extraProf" style="min-height:70px" placeholder="Light armor, simple weapons, tinker's tools...">${esc(c.extraProf)}</textarea>
    <label class="f">Languages</label><input data-k="languages" value="${esc(c.languages)}" placeholder="Common, Draven, Old Kaelid..."></div>`;
}
const STORY = [["backstory", "Backstory"], ["personality", "Personality traits"], ["ideals", "Ideals"], ["bonds", "Bonds"], ["flaws", "Flaws"], ["allies", "Allies"], ["enemies", "Enemies"], ["treasures", "Treasures"]];
function storyHtml(c) {
  return `<div class="card"><h2>Story and personality</h2>${STORY.map(([k, l]) => `<label class="f">${l}</label><textarea data-k="story.${k}" style="min-height:${k === "backstory" ? 110 : 56}px">${esc(c.story[k] || "")}</textarea>`).join("")}</div>`;
}
function textSection(key, title, ph) {
  return `<div class="card"><h2>${title}</h2><textarea data-k="${key}" placeholder="${esc(ph)}">${esc(State.char[key])}</textarea></div>`;
}

/* ---------------- Actions tab ---------------- */
function renderActions() {
  const c = State.char;
  const ps = pactSlots(c); const max = slotMax(c);
  const hasSpells = max.some(Boolean) || ps || c.spells.list.length;
  let out = `<div class="card"><h2>Attacks <small class="grow"></small><button class="btn sm" data-act="atkAdd">+ Add</button></h2>
    ${c.attacks.length ? `<div class="list">${c.attacks.map(a => `<div class="li dc" style="--dc:${dmgColor(a.dmgType) || "var(--line)"}">
      <button class="t" style="background:none;border:0;text-align:left;padding:0" data-act="atkEdit" data-id="${a.id}"><b>${esc(a.name)}</b><span class="mute">${esc([a.range, a.dmgType, a.notes].filter(Boolean).join(" \u00b7 "))}</span></button>
      <button class="rollbtn" data-act="atk" data-id="${a.id}"><small>Hit</small>${sgn(attackHit(c, a))}</button>
      <button class="rollbtn" data-act="atkDmg" data-id="${a.id}"><small>Damage</small>${esc(attackDamageExpr(c, a) || "\u2013")}</button></div>`).join("")}</div>`
      : `<p class="small mute" style="margin:0">Add weapons from your gear (they become attacks automatically) or make one here.</p>`}</div>`;
  out += `<div class="card"><h2>Spellcasting <small class="grow"></small><button class="btn sm" data-act="spellAdd">+ Spell</button></h2>
    <div class="grid3"><div class="stat"><div class="k">Ability</div><div class="v" style="font-size:1.2rem;padding:4px 0">${castingAbility(c).toUpperCase()}</div></div>
    <div class="stat"><div class="k">Save DC</div><div class="v">${spellDC(c)}</div></div>
    <button class="stat" data-act="spellAtk"><div class="k">Spell attack</div><div class="v">${sgn(spellAttack(c))}</div></button></div>
    ${max.some(Boolean) ? `<label class="f">Spell slots (tap a row to spend one)</label><div class="slots">${max.map((m, i) => m ? slotRow(`L${i + 1}`, m, m - int(c.spells.used[i + 1], 0), `data-l="${i + 1}"`, "slot") : "").join("")}</div>` : ""}
    ${ps ? `<label class="f">Pact slots, level ${ps.level} (back on a short rest)</label><div class="slots">${slotRow("Pact", ps.max, ps.max - ps.used, "", "pact")}</div>` : ""}
    ${!hasSpells ? `<p class="small mute">No spellcasting class. Add spells anyway for magic items, feats or glyphwork.</p>` : ""}
    ${spellListHtml(c)}</div>`;
  out += `<div class="card"><h2>Rest</h2><div class="grid2"><button class="btn" data-act="shortRest">Short rest</button><button class="btn" data-act="longRest">Long rest</button></div></div>`;
  return out;
}
/* A level's slots: one tap spends one; an empty level shows Refill instead. */
function slotRow(label, max, left, data, act) {
  return `<div class="slot"><span class="k">${label}</span>${left > 0 ? `<button class="slotrow" data-act="${act}" ${data} aria-label="Spend a ${label} slot">${Array.from({ length: max }, (_, j) => `<i class="pip ${j < left ? "on" : ""}"></i>`).join("")}</button>`
    : `<button class="btn sm refill" data-act="${act}Refill" ${data}>${Array.from({ length: max }, () => `<i class="pip"></i>`).join("")}<span>Tap to refill</span></button>`}</div>`;
}
const SCHOOL_COLORS = { abjuration: "#7fb8ff", conjuration: "#ffb347", divination: "#c9d6ff", enchantment: "#ff8fd0", evocation: "#ff6b4a", illusion: "#b58cff", necromancy: "#8fbf6b", transmutation: "#e6c34a" };
const spellColor = s => dmgColor(s.dmgType) || (s.hl ? DMG_COLORS.healing : "") || SCHOOL_COLORS[String(s.school || s.sc || "").toLowerCase()] || "";
function spellListHtml(c) {
  if (!c.spells.list.length) return "";
  const byLevel = {};
  for (const s of c.spells.list) (byLevel[s.level] = byLevel[s.level] || []).push(s);
  return Object.keys(byLevel).sort((a, b) => a - b).map(l => `<label class="f">${+l === 0 ? "Cantrips" : "Level " + l}</label><div class="list">${byLevel[l].sort((a, b) => a.name.localeCompare(b.name)).map(s => `
    <div class="li dc" style="--dc:${spellColor(s) || "var(--line)"}"><button class="pip ${s.prepared || +l === 0 ? "on" : ""}" style="width:16px;height:16px" data-act="prep" data-id="${s.id}" aria-label="Prepared"></button>
    <button class="t" style="background:none;border:0;text-align:left;padding:0" data-act="spellView" data-id="${s.id}"><b>${esc(s.name)}</b><span class="mute">${esc([s.time, s.range, s.conc ? "concentration" : "", s.ritual ? "ritual" : ""].filter(Boolean).join(" \u00b7 "))}</span></button>
    <button class="rollbtn" data-act="cast" data-id="${s.id}"><small>Cast</small>${esc(spellDamageFor(c, s, s.level) || spellHealFor(c, s, s.level) || "\u2728")}</button></div>`).join("")}</div>`).join("");
}
/* Damage (or healing) dice for a spell at a slot level: cantrips grow at levels 5, 11 and 17, and
   leveled spells add their "for each slot level above" dice. */
function spellDamageFor(c, s, slot) {
  const lv = totalLevel(c);
  if (s.dcl) {
    const keys = Object.keys(s.dcl);
    if (keys.length === 1) return scaleDice(s.dcl[keys[0]], lv >= 17 ? 4 : lv >= 11 ? 3 : lv >= 5 ? 2 : 1);
    let best = ""; for (const [k, v] of Object.entries(s.dcl)) if (lv >= +k) best = v; return best;
  }
  slot = Math.max(slot || s.level, s.level);
  if (s.ds) return s.ds[slot] || addDice(s.ds[s.level] || Object.values(s.ds)[0] || "", s.up, slot - s.level);
  return s.dmg || "";
}
function spellHealFor(c, s, slot) {
  if (!s.hl) return "";
  slot = Math.max(slot || s.level, s.level);
  const dice = addDice(s.hl, s.up, slot - s.level); const m = s.hm ? abMod(c, castingAbility(c)) : 0;
  return m ? `${dice}${m >= 0 ? "+" : "-"}${Math.abs(m)}` : dice;
}

/* ---------------- Gear tab ---------------- */
/* Item kinds for color coding and grouping. */
const ITEM_KINDS = [["weapon", "Weapons", "#ff6b5a"], ["armor", "Armor and shields", "#8fb3d9"], ["magic", "Magic items", "#b58cff"], ["consumable", "Potions and consumables", "#5fd38d"],
  ["tool", "Tools and instruments", "#d4a64a"], ["ammo", "Ammunition", "#e0c08a"], ["aethel", "From Aethel", ""], ["gear", "Gear", "#a7b0bb"]];
function itemKind(i) {
  if (i.kind === "weapon") return "weapon"; if (i.kind === "armor" || i.kind === "shield") return "armor"; if (i.kind === "magic") return /potion|elixir|oil|philter/i.test(i.name) ? "consumable" : "magic";
  const x = i.src === "srd" ? SRD.items.find(y => y.n === i.name) : null; const cat = (x && x.gc) || i.cat || "";
  if (/potion|antitoxin|acid|alchemist|oil|ration|healer|poison|elixir|holy water|food|drink/i.test(i.name + " " + cat)) return "consumable";
  if (/tool|instrument|kit|gaming|supplies/i.test(cat + " " + i.name)) return "tool";
  if (/ammunition|arrows?|bolts?|bullets?|needles?/i.test(cat + " " + i.name)) return "ammo";
  return i.kind === "aethel" ? "aethel" : "gear";
}
const itemColor = i => (ITEM_KINDS.find(k => k[0] === itemKind(i)) || [])[2] || "var(--accent2)";
function renderGear() {
  const c = State.char;
  const w = carryWeight(c), cap = carryCap(c);
  const att = c.items.filter(i => i.attuned).length;
  const row = i => `<div class="swipewrap"><div class="swipebg">Delete</div><div class="li dc swipe" data-swipe="${i.id}" style="--dc:${itemColor(i)}">
      <button class="t" style="background:none;border:0;text-align:left;padding:0" data-act="itemView" data-id="${i.id}"><b>${esc(i.name)}</b>
      <span class="mute">${esc(itemLine(i))}</span></button>
      ${["weapon", "armor", "shield", "magic", "aethel"].includes(i.kind) || i.equippable ? `<button class="chip ${i.equipped ? "on" : ""}" style="margin:0" data-act="equip" data-id="${i.id}">${i.equipped ? "Equipped" : "Equip"}</button>` : ""}
      <div class="counter"><button class="btn" data-act="qty" data-id="${i.id}" data-d="-1" aria-label="One fewer">\u2212</button><span class="v" style="min-width:30px">${i.qty}</span><button class="btn" data-act="qty" data-id="${i.id}" data-d="1" aria-label="One more">+</button></div></div></div>`;
  const byName = (a, b) => a.name.localeCompare(b.name);
  const eq = c.items.filter(i => i.equipped).sort(byName);
  const groups = [eq.length ? ["Equipped", eq, "var(--accent)"] : null].concat(ITEM_KINDS.map(([k, l, col]) => { const part = c.items.filter(i => !i.equipped && itemKind(i) === k).sort(byName); return part.length ? [l, part, col || "var(--accent2)"] : null; })).filter(Boolean);
  return `<div class="card"><h2>Coins</h2><div class="coins">${["cp", "sp", "ep", "gp", "pp"].map(k => `<div><label>${k}</label><input data-k="coins.${k}" data-num inputmode="numeric" value="${int(c.coins[k], 0)}"></div>`).join("")}</div></div>
  <div class="card"><h2>Inventory <small class="grow"></small><button class="btn sm primary" data-act="itemAdd">+ Add</button></h2>
    <div class="row small mute"><span class="grow">Carrying ${Math.round(w * 10) / 10} of ${cap} lb</span><span>Attuned ${att}/3</span></div>
    <div class="weight"><i class="${w > cap ? "over" : ""}" style="width:${clamp(w / cap * 100, 0, 100)}%"></i></div>
    ${c.items.length ? groups.map(([l, list, col]) => `<div class="isec" style="--dc:${col}"><div class="isech">${esc(l)}<span>${list.length}</span></div><div class="list">${list.map(row).join("")}</div></div>`).join("")
      : `<div class="empty">${sigilSvg("crystal")}<p>Nothing carried yet. Add gear from the rules, from the Aethel Codex, or your own.</p></div>`}
  </div>`;
}
/* Swipe an inventory row left to delete it (Undo comes up for a few seconds). */
function mountGearSwipe() {
  $$("[data-swipe]").forEach(row => {
    let x0 = 0, y0 = 0, dx = 0, on = false, locked = false, pid = null;
    row.addEventListener("pointerdown", e => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; on = true; locked = false; pid = e.pointerId; });
    row.addEventListener("pointermove", e => {
      if (!on || e.pointerId !== pid) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!locked) { if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) { on = false; return; } if (Math.abs(mx) > 12) { locked = true; try { row.setPointerCapture(pid); } catch (err) { /* ignore */ } } else return; }
      dx = Math.min(0, mx); row.style.transform = `translateX(${dx}px)`; row.classList.add("dragging");
      row.parentElement.classList.toggle("armed", dx < -row.offsetWidth * .35);
    });
    const end = () => {
      if (!on) return; on = false; row.classList.remove("dragging");
      if (locked && dx < -row.offsetWidth * .35) { row.style.transform = `translateX(-110%)`; row.dataset.gone = "1"; setTimeout(() => removeItemUndo(row.dataset.swipe), 160); }
      else { row.style.transform = ""; row.parentElement.classList.remove("armed"); }
      if (locked) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; row.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => row.removeEventListener("click", stop, { capture: true }), 400); }
    };
    row.addEventListener("pointerup", end); row.addEventListener("pointercancel", end);
  });
}
function removeItemUndo(id) {
  const c = State.char; const pos = c.items.findIndex(x => x.id === id); if (pos < 0) return;
  const item = c.items[pos]; const atks = c.attacks.filter(a => a.itemId === id); const pins = c.pins.filter(p => p.id === id);
  c.items.splice(pos, 1); c.attacks = c.attacks.filter(a => a.itemId !== id); unpin(id); saveNow(); render(); buzz(20);
  undoToast(`${item.name} deleted.`, () => { if (item.qty < 1) item.qty = 1; c.items.splice(Math.min(pos, c.items.length), 0, item); c.attacks.push(...atks); c.pins.push(...pins); saveNow(); render(); });
}
function itemLine(i) {
  const bits = [];
  if (i.src === "wa") bits.push("Aethel");
  if (i.kind === "weapon" && i.dmg) bits.push(`${i.dmg} ${(i.dmgType || "").toLowerCase()}`.trim());
  if (i.kind === "armor") bits.push(`AC ${i.ac}${i.dx === "full" ? " + Dex" : i.dx === "max2" ? " + Dex (max 2)" : ""}`);
  if (i.kind === "shield") bits.push(`+${i.ac} AC`);
  if (i.rarity) bits.push(i.rarity);
  if (i.attuned) bits.push("attuned");
  if (i.charges && i.charges.max) bits.push(`${i.charges.cur}/${i.charges.max} charges`);
  if (num(i.weight)) bits.push(`${i.weight} lb`);
  return bits.join(" \u00b7 ");
}

/* ---------------- Codex tab ---------------- */
let codexMode = "aethel", codexQuery = "", codexFilter = "", rulesKind = "spells";
function renderCodex() {
  const seg = `<div class="seg" style="margin-bottom:10px"><button class="${codexMode === "aethel" ? "on" : ""}" data-act="codexMode" data-k="aethel">Aethel</button><button class="${codexMode === "rules" ? "on" : ""}" data-act="codexMode" data-k="rules">Rules</button></div>`;
  if (codexMode === "rules") {
    return seg + `<div class="scrollx" style="margin-bottom:8px">${[["spells", "Spells"], ["items", "Equipment"], ["magic", "Magic items"], ["conditions", "Conditions"], ["mastery", "Weapon masteries"]].map(([k, l]) => `<button class="chip ${rulesKind === k ? "on" : ""}" data-act="rulesKind" data-k="${k}">${l}</button>`).join("")}</div>
      <div class="searchbox"><input id="cq" type="search" placeholder="Search ${rulesKind}" value="${esc(codexQuery)}" autocomplete="off"></div><div id="cres"></div>
      <p class="small mute">Rules text from the System Reference Document 5.2 (2024 rules), CC BY 4.0.</p>`;
  }
  const connected = WA.ready();
  let head = "";
  if (!connected) {
    head = `<div class="card"><h2>Connect to the Aethel World Anvil</h2><p class="small" style="margin-top:0">The Codex reads the campaign's World Anvil with your own World Anvil account, so you only see what your game master has revealed to you.</p>
      <ol class="small" style="padding-left:20px;line-height:1.5"><li>${WA.relay() ? "The campaign relay is set." : "Open the invite link from your game master (or paste it in More > World Anvil)."}</li><li>On World Anvil, make a personal API token and paste it in More > World Anvil.</li><li>Tap Sync.</li></ol>
      <button class="btn primary" data-act="waSettings">Set up World Anvil</button></div>`;
  }
  return seg + renderCodexAethel(head);
}
function ago(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 90) return "just now"; if (s < 3600) return Math.round(s / 60) + " min ago"; if (s < 86400 * 2) return Math.round(s / 3600) + " h ago";
  return new Date(t).toLocaleDateString();
}
function mountCodex() {
  const q = $("#cq"); if (!q) return;
  const draw = () => {
    codexQuery = q.value;
    const res = $("#cres");
    if (codexMode === "rules") {
      const src = SRD[rulesKind] || []; const term = q.value.trim();
      const list = term ? search(src, term, x => x.n, 400) : src;
      const color = x => rulesKind === "spells" ? srdSpellColor(x) : rulesKind === "magic" ? "#b58cff" : rulesKind === "items" ? itemColor({ kind: x.k, name: x.n, cat: equipCat(x) }) : "";
      const row = x => `<button class="li dc" style="--dc:${color(x) || "var(--line)"}" data-act="rulesView" data-k="${rulesKind}" data-n="${esc(x.n)}"><span class="t"><b>${esc(x.n)}</b><span class="mute">${esc(rulesLine(rulesKind, x))}</span></span></button>`;
      const secs = rulesKind === "spells" ? spellSections(list) : rulesKind === "items" ? equipSections(list) : rulesKind === "magic" ? magicSections(list) : null;
      res.innerHTML = !list.length ? `<div class="empty">No match.</div>` : secs ? groupHtml(secs, row, !!term) : `<div class="card"><div class="list">${list.map(row).join("")}</div></div>`;
      return;
    }
  };
  if (codexMode !== "rules") { mountCodexAethel(); return; }
  q.addEventListener("input", draw); draw();
}
function rulesLine(kind, x) {
  if (kind === "spells") return `${x.l ? "Level " + x.l : "Cantrip"} ${x.sc.toLowerCase()} \u00b7 ${x.cl.join(", ")}`;
  if (kind === "items") return [x.wc || x.ak || x.gc || (x.k === "shield" ? "Shield" : ""), x.dd ? x.dd + " " + x.dt.toLowerCase() : "", x.ms ? "mastery " + x.ms : "", x.ac ? "AC " + x.ac : "", x.$].filter(Boolean).join(" \u00b7 ");
  if (kind === "magic") return [x.mc, x.ra, x.at ? "attunement" : ""].filter(Boolean).join(" \u00b7 ");
  return x.d.slice(0, 80);
}

/* ---------------- More tab ---------------- */
function renderMore() {
  const s = State.settings;
  return `<div class="card"><h2>Characters <small class="grow"></small><button class="btn sm" data-act="newChar">+ New</button></h2><div class="list">${State.chars.map(c => `
    <div class="li"><button class="t" style="background:none;border:0;text-align:left;padding:0" data-act="switchChar" data-id="${c.id}"><b>${esc(c.name)}</b><span class="mute">${esc(c.classes.map(k => k.name + " " + k.level).join(" / "))}${c.id === State.activeId ? " \u00b7 playing now" : ""}</span></button>
    <button class="btn sm ghost" data-act="charMenu" data-id="${c.id}">\u2022\u2022\u2022</button></div>`).join("") || `<p class="mute small">No characters yet.</p>`}</div></div>
  <div class="card"><h2>Make it yours</h2><div class="grid2"><button class="btn" data-act="themeStudio">Theme studio</button><button class="btn" data-act="layout">Arrange sheet</button></div></div>
  <div class="card"><h2>World Anvil</h2><p class="small" style="margin-top:0">${WA.ready() ? `Connected${s.waUser ? " as <b>" + esc(s.waUser) + "</b>" : ""}.` : WA.relay() ? "Campaign relay set. Add your World Anvil token." : "Not connected yet."}</p><button class="btn" data-act="waSettings">World Anvil settings</button></div>
  <div class="card"><h2>Backup</h2><p class="small" style="margin-top:0">${s.lastBackup ? "Last backup " + ago(s.lastBackup) + "." : "No backup yet."} One file holds every character and your themes. Your World Anvil token is never in it.</p>
    <div class="grid2"><button class="btn primary" data-act="backup">Back up</button><button class="btn" data-act="restore">Restore</button></div></div>
  <div class="card"><h2>Help</h2><div class="list">
    <button class="li" data-act="guide"><span class="t"><b>How to use Manaslate</b></span></button>
    <button class="li" data-act="tipsAgain"><span class="t"><b>Show the screen tips again</b></span></button>
    <button class="li" data-act="history"><span class="t"><b>What's new</b><span class="mute">Every version's changes</span></span></button>
    <label class="li"><span class="t"><b>Rules</b><span class="mute">Spell slots for half casters and exhaustion follow this</span></span><select data-set="rules" style="width:auto"><option value="2024" ${s.rules !== "2014" ? "selected" : ""}>2024 rules</option><option value="2014" ${s.rules === "2014" ? "selected" : ""}>2014 rules</option></select></label>
    <label class="li"><span class="t"><b>Vibrate on rolls</b></span><input type="checkbox" data-set="haptics" ${s.haptics ? "checked" : ""}></label>
    <label class="li"><span class="t"><b>Effects</b><span class="mute">A short animation when you attack, cast or heal</span></span><input type="checkbox" data-set="fx" ${s.fx !== false ? "checked" : ""}></label>
    <label class="li"><span class="t"><b>Effect sounds</b><span class="mute">Follows your phone's media volume</span></span><input type="checkbox" data-set="fxSound" ${s.fxSound !== false ? "checked" : ""}></label></div></div>
  <div class="card"><h2>About</h2><p class="small" style="margin:0;line-height:1.5">Manaslate ${esc(APP_VERSION)}${IS_ANDROID ? " for Android" : ""}. A free companion for the Aethel campaign. Your data stays on this phone.<br><br>
    This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.<br><br>
    Manaslate is unofficial and isn't affiliated with or endorsed by Wizards of the Coast or World Anvil.</p></div>`;
}

/* ---------------- Editing a character ---------------- */
function editCharacter() {
  const c = State.char;
  const classRows = () => c.classes.map((k, i) => `<div class="card" style="padding:10px"><div class="grid2">
      <div><label class="f">Class</label><input data-ck="${i}.name" list="classList" value="${esc(k.name)}"></div>
      <div><label class="f">Level</label><input data-ck="${i}.level" inputmode="numeric" value="${k.level}"></div>
      <div><label class="f">Subclass</label><input data-ck="${i}.sub" value="${esc(k.sub)}"></div>
      <div><label class="f">Hit die</label><select data-ck="${i}.hd">${[6, 8, 10, 12].map(d => `<option value="${d}" ${int(k.hd) === d ? "selected" : ""}>d${d}</option>`).join("")}</select></div>
      <div><label class="f">Spellcasting</label><select data-ck="${i}.caster">${[["none", "None"], ["full", "Full caster"], ["half", "Half caster"], ["artificer", "Half caster (rounds up)"], ["third", "Third caster"], ["pact", "Pact magic"]].map(([v, l]) => `<option value="${v}" ${k.caster === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div><label class="f">Casting ability</label><select data-ck="${i}.ab"><option value="">None</option>${ABILITIES.map(([a, n]) => `<option value="${a}" ${k.ab === a ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>
      ${c.classes.length > 1 ? `<button class="btn sm danger" style="margin-top:8px" data-delclass="${i}">Remove this class</button>` : ""}</div>`).join("");
  const body = `<datalist id="classList">${Object.keys(CLASSES).map(k => `<option value="${k}">`).join("")}</datalist>
    <label class="f">Name</label><input data-e="name" value="${esc(c.name)}">
    <div class="grid2"><div><label class="f">Ancestry</label><input data-e="ancestry" value="${esc(c.ancestry)}"></div><div><label class="f">Background</label><input data-e="background" value="${esc(c.background)}"></div>
    <div><label class="f">Faction or house</label><input data-e="faction" value="${esc(c.faction)}" placeholder="Free Cities of Drenn..."></div><div><label class="f">Player</label><input data-e="player" value="${esc(c.player)}"></div></div>
    <h3 style="color:var(--accent);margin:18px 0 6px">Classes</h3><div id="classes">${classRows()}</div><button class="btn sm" data-addclass>+ Multiclass</button>
    <h3 style="color:var(--accent);margin:18px 0 6px">Ability scores</h3><div class="grid3">${ABILITIES.map(([k, n]) => `<div><label class="f">${n}</label><input data-e="abilities.${k}" data-num inputmode="numeric" value="${c.abilities[k]}"></div>`).join("")}</div>
    <h3 style="color:var(--accent);margin:18px 0 6px">Saving throw proficiencies</h3><div class="chips">${ABILITIES.map(([k, n]) => `<button class="chip ${c.saveProf[k] ? "on" : ""}" data-save="${k}">${n}</button>`).join("")}</div>
    <h3 style="color:var(--accent);margin:18px 0 6px">Skills</h3><p class="small mute" style="margin-top:0">Tap to cycle: not proficient, proficient, expertise.</p>
    <div class="list">${SKILLS.map(([k, n]) => `<button class="li" data-skill="${k}"><span class="prof p${int(c.skills[k], 0)}"></span><span class="t">${n}</span><span class="mute small">${["", "Proficient", "Expertise"][int(c.skills[k], 0)]}</span></button>`).join("")}</div>
    <label class="li"><span class="t"><b>Jack of all trades</b><span class="mute">Half proficiency on other checks and initiative</span></span><input type="checkbox" data-e="jack" ${c.jack ? "checked" : ""}></label>
    <h3 style="color:var(--accent);margin:18px 0 6px">Defense and movement</h3>
    <div class="grid2"><div><label class="f">Max HP</label><input data-e="hp.max" data-num inputmode="numeric" value="${c.hp.max}"></div><div><label class="f">Speed</label><input data-e="speed" value="${esc(c.speed)}"></div>
    <div><label class="f">Armor class</label><select data-e="ac.mode"><option value="auto" ${c.ac.mode === "auto" ? "selected" : ""}>From equipped gear</option><option value="manual" ${c.ac.mode === "manual" ? "selected" : ""}>Type it in</option></select></div>
    <div><label class="f">AC if typed in</label><input data-e="ac.manual" data-num inputmode="numeric" value="${c.ac.manual}"></div>
    <div><label class="f">Without armor</label><select data-e="ac.unarmored">${[["none", "10 + Dex"], ["barbarian", "10 + Dex + Con"], ["monk", "10 + Dex + Wis"], ["mage", "13 + Dex (mage armor)"]].map(([v, l]) => `<option value="${v}" ${c.ac.unarmored === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div><label class="f">Extra AC bonus</label><input data-e="ac.bonus" data-num inputmode="numeric" value="${c.ac.bonus}"></div>
    <div><label class="f">Initiative bonus</label><input data-e="initBonus" data-num inputmode="numeric" value="${c.initBonus}"></div>
    <div><label class="f">Spellcasting ability</label><select data-e="spells.ab"><option value="">From class</option>${ABILITIES.map(([a, n]) => `<option value="${a}" ${c.spells.ab === a ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>
    <label class="f">Spell slots</label><select data-e="spells.slotsMode"><option value="auto" ${c.spells.slotsMode !== "manual" ? "selected" : ""}>Work them out from my classes</option><option value="manual" ${c.spells.slotsMode === "manual" ? "selected" : ""}>Type them in</option></select>
    <div class="grid3 ${c.spells.slotsMode === "manual" ? "" : "hide"}" id="manualSlots">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => `<div><label class="f">Level ${l}</label><input data-e="spells.manual.${l}" data-num inputmode="numeric" value="${int(c.spells.manual[l], 0)}"></div>`).join("")}</div>
    <div class="grid2"><div><label class="f">Experience</label><input data-e="xp" data-num inputmode="numeric" value="${c.xp}"></div><div><label class="f">Alignment</label><input data-e="alignment" value="${esc(c.alignment)}"></div></div>
    <div class="btnrow"><button class="btn sm" data-maxhp>Suggest max HP from classes</button></div>`;
  openSheet("Edit character", body, {
    footer: `<button class="btn primary" data-done>Done</button>`,
    onClose: () => { saveNow(); applyTheme(); render(); },
    mount: (el, close) => {
      $("[data-done]", el).onclick = close;
      el.addEventListener("change", e => {
        const t = e.target;
        if (t.dataset.e) {
          let v = t.type === "checkbox" ? t.checked : t.value;
          if (t.dataset.num !== undefined) v = int(v, 0);
          setPath(c, t.dataset.e, v);
          if (t.dataset.e === "hp.max") c.hp.cur = Math.min(c.hp.cur, c.hp.max);
          if (t.dataset.e === "spells.slotsMode") $("#manualSlots", el).classList.toggle("hide", v !== "manual");
        }
        if (t.dataset.ck) {
          const [i, k] = t.dataset.ck.split("."); const cl = c.classes[+i];
          if (k === "name") {
            cl.name = t.value.trim() || "Adventurer";
            const p = CLASSES[cl.name];
            if (p) { cl.hd = p.hd; cl.caster = p.caster; cl.ab = p.ab || ""; $("#classes", el).innerHTML = classRows(); }
          } else cl[k] = k === "level" ? clamp(int(t.value, 1), 1, 20) : k === "hd" ? int(t.value, 8) : t.value;
        }
        saveSoon();
      });
      el.addEventListener("click", e => {
        const t = e.target.closest("button"); if (!t) return;
        if (t.dataset.save) { c.saveProf[t.dataset.save] = !c.saveProf[t.dataset.save]; t.classList.toggle("on"); saveSoon(); }
        if (t.dataset.skill) {
          const k = t.dataset.skill; c.skills[k] = (int(c.skills[k], 0) + 1) % 3;
          $(".prof", t).className = "prof p" + c.skills[k]; $(".small", t).textContent = ["", "Proficient", "Expertise"][c.skills[k]]; saveSoon();
        }
        if (t.dataset.addclass !== undefined) { c.classes.push(classEntry("Wizard", 1)); $("#classes", el).innerHTML = classRows(); saveSoon(); }
        if (t.dataset.delclass !== undefined) { c.classes.splice(+t.dataset.delclass, 1); $("#classes", el).innerHTML = classRows(); saveSoon(); }
        if (t.dataset.maxhp !== undefined) { const hp = startingHp(c); c.hp.max = hp; c.hp.cur = Math.min(c.hp.cur, hp) || hp; $('[data-e="hp.max"]', el).value = hp; toast("Max HP set to " + hp + " (average rolls)."); saveSoon(); }
      });
    },
  });
}

/* ---------------- Attacks ---------------- */
function editAttack(id) {
  const c = State.char; let a = c.attacks.find(x => x.id === id);
  const isNew = !a;
  if (!a) a = { id: uid(), name: "", ability: "str", prof: true, hitBonus: 0, dmg: "1d6", dmgBonus: 0, addMod: true, dmgType: "Slashing", range: "5 ft", notes: "" };
  const pinned = c.pins.some(p => p.type === "attack" && p.id === a.id);
  openSheet(isNew ? "New attack" : a.name, `
    <label class="f">Name</label><input id="aName" value="${esc(a.name)}" placeholder="Arcflame pistol">
    <div class="grid2"><div><label class="f">Ability</label><select id="aAb">${[["str", "Strength"], ["dex", "Dexterity"], ["finesse", "Best of Str or Dex"], ["spell", "Spellcasting"], ["con", "Constitution"], ["int", "Intelligence"], ["wis", "Wisdom"], ["cha", "Charisma"], ["none", "None"]].map(([v, l]) => `<option value="${v}" ${a.ability === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div><label class="f">Extra to-hit bonus</label><input id="aHit" inputmode="numeric" value="${a.hitBonus}"></div>
    <div><label class="f">Damage dice</label><input id="aDmg" value="${esc(a.dmg)}" placeholder="1d8 or 2d6+1d4"></div>
    <div><label class="f">Extra damage</label><input id="aDb" inputmode="numeric" value="${a.dmgBonus}"></div>
    <div><label class="f">Damage type</label><input id="aType" list="dmgTypes" value="${esc(a.dmgType)}"></div>
    <div><label class="f">Range</label><input id="aRange" value="${esc(a.range)}"></div></div>
    <datalist id="dmgTypes">${DAMAGE_TYPES.map(d => `<option value="${d}">`).join("")}</datalist>
    <label class="li"><span class="t">Proficient</span><input type="checkbox" id="aProf" ${a.prof !== false ? "checked" : ""}></label>
    <label class="li"><span class="t">Add ability modifier to damage</span><input type="checkbox" id="aMod" ${a.addMod !== false ? "checked" : ""}></label>
    <label class="f">Notes</label><input id="aNotes" value="${esc(a.notes)}" placeholder="Versatile, loading, glyph-charged...">
    ${isNew ? "" : `<div class="btnrow"><button class="btn sm" data-pin>${pinned ? "Unpin from quick bar" : "Pin to quick bar"}</button><button class="btn sm danger" data-del>Delete</button></div>`}`, {
    footer: `<button class="btn primary" data-save>Save</button>`,
    mount: (el, close) => {
      $("[data-save]", el).onclick = () => {
        a.name = $("#aName", el).value.trim() || "Attack"; a.ability = $("#aAb", el).value; a.hitBonus = int($("#aHit", el).value, 0);
        a.dmg = $("#aDmg", el).value.trim(); a.dmgBonus = int($("#aDb", el).value, 0); a.dmgType = $("#aType", el).value.trim();
        a.range = $("#aRange", el).value.trim(); a.prof = $("#aProf", el).checked; a.addMod = $("#aMod", el).checked; a.notes = $("#aNotes", el).value.trim();
        if (a.dmg && !rollExpr(a.dmg)) { toast("Damage dice should look like 1d8 or 2d6+1d4."); return; }
        if (isNew) c.attacks.push(a);
        saveNow(); close(); render();
      };
      const pb = $("[data-pin]", el); if (pb) pb.onclick = () => { togglePin("attack", a.id); close(); render(); };
      const db = $("[data-del]", el); if (db) db.onclick = async () => { if (await confirmBox("Delete attack?", esc(a.name), "Delete", true)) { c.attacks = c.attacks.filter(x => x.id !== a.id); unpin(a.id); saveNow(); close(); render(); } };
    },
  });
}
function rollAttack(id, dmgOnly) {
  const c = State.char; const a = c.attacks.find(x => x.id === id); if (!a) return;
  const dmg = attackDamageExpr(c, a);
  if (dmgOnly) { if (dmg) doRoll(a.name + " damage", dmg, { kind: a.dmgType ? "Damage (" + a.dmgType.toLowerCase() + ")" : "Damage", fx: a.dmgType || "slashing" }); return; }
  doAttack(a.name, "1d20" + (attackHit(c, a) >= 0 ? "+" : "") + attackHit(c, a), dmg, a.dmgType, a.dmgType || "slashing");
}
function togglePin(type, id) {
  const c = State.char;
  if (c.pins.some(p => p.id === id)) unpin(id);
  else { c.pins.push({ type, id }); toast("Pinned to the quick bar on your sheet."); }
  saveNow();
}
function unpin(id) { const c = State.char; c.pins = c.pins.filter(p => p.id !== id); }

/* ---------------- Spells ---------------- */
/* ---------------- Grouped lists (no list is ever one long wall) ---------------- */
/* sections: [label, items, color]. Folded unless open is true; a search opens every section. */
function groupHtml(sections, row, open) {
  sections = sections.filter(x => x[1].length);
  if (!sections.length) return `<div class="empty">No match.</div>`;
  const all = open || sections.length === 1;
  return sections.map(([label, items, color]) => `<details class="grp"${all ? " open" : ""}${color ? ` style="--dc:${color}"` : ""}><summary><b>${esc(label)}</b><span>${items.length}</span></summary><div class="list">${items.map(row).join("")}</div></details>`).join("");
}
const LEVEL_NAMES = ["Cantrips", "Level 1", "Level 2", "Level 3", "Level 4", "Level 5", "Level 6", "Level 7", "Level 8", "Level 9"];
const spellSections = list => LEVEL_NAMES.map((l, i) => [l, list.filter(x => x.l === i)]);
const srdSpellColor = x => spellColor({ dmgType: x.dt, sc: x.sc, hl: x.hl });
const EQUIP_ORDER = ["Simple Melee Weapons", "Simple Ranged Weapons", "Martial Melee Weapons", "Martial Ranged Weapons", "Light Armor", "Medium Armor", "Heavy Armor", "Shields", "Ammunition", "Adventuring Gear", "Equipment Packs", "Arcane Foci", "Druidic Foci", "Holy Symbols", "Artisan's Tools", "Other Tools", "Gaming Sets", "Musical Instruments"];
const equipCat = x => x.wc || x.ak || x.gc || (x.k === "shield" ? "Shields" : "Other");
function equipSections(list) {
  const cats = [...new Set(list.map(equipCat))].sort((a, b) => ((EQUIP_ORDER.indexOf(a) + 1) || 99) - ((EQUIP_ORDER.indexOf(b) + 1) || 99) || a.localeCompare(b));
  return cats.map(k => [k, list.filter(x => equipCat(x) === k), itemColor({ kind: /weapon/i.test(k) ? "weapon" : /armor|shield/i.test(k) ? "armor" : "gear", name: k, cat: k })]);
}
const MAGIC_ORDER = ["Weapons", "Armor", "Potions", "Rings", "Wands", "Staffs", "Wondrous Items"];
const RARITIES = ["Common", "Uncommon", "Rare", "Very Rare", "Legendary", "Artifact"];
const rarityOf = x => /varies|,|or /i.test(x.ra) ? "Varies" : (RARITIES.find(r => new RegExp("^" + r, "i").test(x.ra)) || "Varies");
function magicSections(list) {
  const cats = [...new Set(list.map(x => x.mc || "Other"))].sort((a, b) => ((MAGIC_ORDER.indexOf(a) + 1) || 99) - ((MAGIC_ORDER.indexOf(b) + 1) || 99));
  return cats.map(k => [k, list.filter(x => (x.mc || "Other") === k).sort((a, b) => RARITIES.indexOf(rarityOf(a)) - RARITIES.indexOf(rarityOf(b)) || a.n.localeCompare(b.n)), "#b58cff"]);
}
/* Chips row helper: [[value, label]], current value, data attribute name. */
const chipRow = (opts, cur, attr) => `<div class="chips">${opts.map(([v, l]) => `<button class="chip ${String(cur) === String(v) ? "on" : ""}" data-${attr}="${esc(v)}">${esc(l)}</button>`).join("")}</div>`;

function addSpellSheet() {
  const c = State.char;
  openSheet("Add a spell", `<div class="searchbox"><input id="sq" type="search" placeholder="Search the rules spells" autocomplete="off"></div>
    <div class="chips" id="sl" style="margin:6px 0"></div><div id="sres"></div>
    <div class="card" style="margin-top:10px"><h2>Your own spell or glyph</h2><div class="grid2"><div><label class="f">Name</label><input id="cn"></div><div><label class="f">Level (0 = cantrip)</label><input id="cl" inputmode="numeric" value="1"></div>
    <div><label class="f">Damage dice (optional)</label><input id="cd" placeholder="3d6"></div><div><label class="f">Damage type</label><input id="ct" list="dmgTypes2"></div></div>
    <datalist id="dmgTypes2">${DAMAGE_TYPES.map(d => `<option value="${d}">`).join("")}</datalist>
    <label class="f">What it does</label><textarea id="cdesc" style="min-height:70px"></textarea><button class="btn primary" style="margin-top:8px" data-custom>Add my spell</button></div>`, {
    mount: (el, close) => {
      let lvl = -1;
      const mine = [...new Set(c.classes.map(k => k.name).filter(n => SRD.spells.some(s => s.cl.includes(n))))];
      let cls = mine.length ? "mine" : "all";
      const levels = () => { $("#sl", el).innerHTML = (mine.length ? chipRow([["mine", "My class: " + mine.join(", ")], ["all", "All classes"]], cls, "cls") : "") +
        chipRow([-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => [l, l === -1 ? "All levels" : l === 0 ? "Cantrip" : "Level " + l]), lvl, "l"); };
      const draw = () => {
        let src = SRD.spells; if (lvl >= 0) src = src.filter(s => s.l === lvl);
        if (cls === "mine") src = src.filter(s => s.cl.some(n => mine.includes(n)));
        const term = $("#sq", el).value.trim();
        let list = term ? search(src, term, s => s.n, 400) : src; let note = "";
        // A search that finds nothing on your class list looks through every class.
        if (term && !list.length && cls === "mine") { list = search(SRD.spells.filter(s => lvl < 0 || s.l === lvl), term, s => s.n, 400); if (list.length) note = `<p class="small mute">Not on your class list, so showing every class.</p>`; }
        const row = s => `<div class="li dc" style="--dc:${srdSpellColor(s) || "var(--line)"}"><span class="t"><b>${esc(s.n)}</b><span class="mute">${esc([s.sc, s.dt ? s.dt.toLowerCase() : "", s.cl.join(", ")].filter(Boolean).join(" \u00b7 "))}</span></span>
          ${c.spells.list.some(x => x.name === s.n) ? `<span class="badge acc">Added</span>` : `<button class="btn sm" data-add="${esc(s.n)}">Add</button>`}</div>`;
        $("#sres", el).innerHTML = note + groupHtml(spellSections(list), row, !!term || lvl >= 0);
      };
      levels(); draw();
      $("#sq", el).addEventListener("input", draw);
      el.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.l !== undefined) { lvl = +b.dataset.l; levels(); draw(); }
        if (b.dataset.cls) { cls = b.dataset.cls; levels(); draw(); }
        if (b.dataset.add) { const s = SRD.spells.find(x => x.n === b.dataset.add); c.spells.list.push(spellFromSrd(s)); saveNow(); b.outerHTML = `<span class="badge acc">Added</span>`; toast(s.n + " added."); }
        if (b.dataset.custom !== undefined) {
          const n = $("#cn", el).value.trim(); if (!n) { toast("Give it a name."); return; }
          const d = $("#cd", el).value.trim(); if (d && !rollExpr(d)) { toast("Damage dice should look like 3d6."); return; }
          c.spells.list.push({ id: uid(), name: n, level: clamp(int($("#cl", el).value, 0), 0, 9), dmg: d, dmgType: $("#ct", el).value.trim(), desc: $("#cdesc", el).value, prepared: true, custom: true });
          saveNow(); close(); render(); toast(n + " added.");
        }
      });
    },
    onClose: () => render(),
  });
}
function spellFromSrd(s) {
  return { id: uid(), name: s.n, level: s.l, school: s.sc, time: s.t, range: s.r, comp: s.c, mat: s.m, dur: s.du, conc: !!s.co, ritual: !!s.ri,
    desc: s.d, higher: s.h, attack: s.at || "", save: s.dc || "", dmgType: s.dt || "", ds: s.ds || null, dcl: s.dcl || null,
    up: s.up || "", hl: s.hl || "", hm: !!s.hm,
    dmg: s.dcl ? Object.values(s.dcl)[0] : s.ds ? (s.ds[s.l] || Object.values(s.ds)[0]) : "", prepared: s.l === 0 };
}
function viewSpell(id) {
  const c = State.char; const s = c.spells.list.find(x => x.id === id); if (!s) return;
  const pinned = c.pins.some(p => p.id === s.id);
  openSheet(s.name, `<div class="chips">${[s.level ? "Level " + s.level : "Cantrip", s.school, s.conc ? "Concentration" : "", s.ritual ? "Ritual" : ""].filter(Boolean).map(x => `<span class="badge acc" style="margin:0 6px 6px 0">${esc(x)}</span>`).join("")}</div>
    <dl class="facts">${[["Casting time", s.time], ["Range", s.range], ["Components", [s.comp, s.mat ? "(" + s.mat + ")" : ""].filter(Boolean).join(" ")], ["Duration", s.dur], ["Saving throw", s.save ? s.save.toUpperCase() + " save, DC " + spellDC(c) : ""], ["Damage", spellDamageFor(c, s, s.level) ? spellDamageFor(c, s, s.level) + " " + (s.dmgType || "").toLowerCase() : ""], ["Healing", spellHealFor(c, s, s.level)]].filter(f => f[1]).map(f => `<dt>${f[0]}</dt><dd>${esc(f[1])}</dd>`).join("")}</dl>
    <div class="prose" style="margin-top:10px">${esc(s.desc || "").replace(/\n/g, "<br><br>")}${s.higher ? `<p><b>At higher levels.</b> ${esc(s.higher)}</p>` : ""}</div>
    <div class="btnrow"><button class="btn sm" data-pin>${pinned ? "Unpin" : "Pin to quick bar"}</button><button class="btn sm danger" data-del>Remove spell</button></div>`, {
    footer: `<button class="btn primary" data-cast>Cast</button>`,
    mount: (el, close) => {
      $("[data-cast]", el).onclick = () => { close(); castSpell(s.id); };
      $("[data-pin]", el).onclick = () => { togglePin("spell", s.id); close(); render(); };
      $("[data-del]", el).onclick = async () => { if (await confirmBox("Remove " + s.name + "?", "It comes off this character's spell list.", "Remove", true)) { c.spells.list = c.spells.list.filter(x => x.id !== s.id); unpin(s.id); saveNow(); close(); render(); } };
    },
  });
}
/* Cast: pick a slot (if it needs one), spend it, and roll the attack or damage. */
function castSpell(id) {
  const c = State.char; const s = c.spells.list.find(x => x.id === id); if (!s) return;
  const finish = slot => {
    const dmg = spellDamageFor(c, s, slot);
    const heal = spellHealFor(c, s, slot);
    if (heal && !dmg) { doRoll(s.name + " healing", heal, { kind: "Healing", fx: "healing" }); saveNow(); render(); return; }
    if (s.attack) doAttack(s.name, "1d20+" + spellAttack(c), dmg, s.dmgType, s.dmgType || "magic");
    else if (dmg) doRoll(s.name + (s.save ? ` (${s.save.toUpperCase()} save DC ${spellDC(c)})` : ""), dmg, { kind: "Damage" + (s.dmgType ? " (" + s.dmgType.toLowerCase() + ")" : ""), fx: s.dmgType || "magic" });
    else { toast(`${s.name} cast${slot ? " at level " + slot : ""}.${s.save ? ` ${s.save.toUpperCase()} save DC ${spellDC(c)}.` : ""}`); FX.play("magic"); }
    saveNow(); render();
  };
  if (!s.level) { finish(0); return; }
  const max = slotMax(c); const ps = pactSlots(c);
  const opts = [];
  for (let l = s.level; l <= 9; l++) { const left = max[l - 1] - int(c.spells.used[l], 0); if (max[l - 1]) opts.push({ k: "s" + l, l, left, label: `Level ${l} slot`, sub: `${left} left` }); }
  if (ps && ps.level >= s.level) opts.push({ k: "pact", l: ps.level, left: ps.max - ps.used, label: `Pact slot (level ${ps.level})`, sub: `${ps.max - ps.used} left` });
  opts.push({ k: "free", l: s.level, left: 1, label: "Without a slot", sub: "Ritual, item or free cast" });
  openSheet("Cast " + s.name, `<div class="list">${opts.map(o => `<button class="li" data-k="${o.k}" ${o.left <= 0 ? "disabled" : ""}><span class="t"><b>${o.label}</b><span class="mute">${o.sub}</span></span></button>`).join("")}</div>`, {
    mount: (el, close) => el.addEventListener("click", e => {
      const b = e.target.closest("button[data-k]"); if (!b || b.disabled) return;
      const o = opts.find(x => x.k === b.dataset.k);
      if (o.k === "pact") c.spells.pactUsed = int(c.spells.pactUsed, 0) + 1;
      else if (o.k !== "free") c.spells.used[o.l] = int(c.spells.used[o.l], 0) + 1;
      close(); finish(o.l);
    }),
  });
}

/* ---------------- Items ---------------- */
function addItemSheet(startMode) {
  const c = State.char; let mode = startMode || "rules"; let kind = "items"; let rar = ""; let waRows = null;
  openSheet("Add to inventory", `<div class="seg" id="im"></div><div id="ib" style="margin-top:10px"></div>`, {
    onClose: () => render(),
    mount: (el, close) => {
      const draw = () => {
        $("#im", el).innerHTML = [["rules", "Rules"], ["aethel", "Aethel"], ["custom", "My own"]].map(([k, l]) => `<button class="${mode === k ? "on" : ""}" data-m="${k}">${l}</button>`).join("");
        const ib = $("#ib", el);
        if (mode === "custom") {
          ib.innerHTML = `<label class="f">Name</label><input id="xn" placeholder="Glowstone lantern">
            <div class="grid2"><div><label class="f">Kind</label><select id="xk"><option value="gear">Gear</option><option value="weapon">Weapon</option><option value="armor">Armor</option><option value="shield">Shield</option><option value="magic">Magic item</option></select></div>
            <div><label class="f">Quantity</label><input id="xq" inputmode="numeric" value="1"></div><div><label class="f">Weight (lb)</label><input id="xw" inputmode="decimal" value="0"></div><div><label class="f">Value</label><input id="xv" placeholder="5 gp"></div></div>
            <label class="f">Description</label><textarea id="xd" style="min-height:70px"></textarea><button class="btn primary block" style="margin-top:10px" data-addc>Add item</button>`;
          return;
        }
        if (mode === "aethel") {
          if (!Codex.list.length) { ib.innerHTML = `<div class="empty">The Aethel Codex is empty on this phone. ${WA.ready() ? "Sync it in the Codex tab." : "Connect World Anvil in More first."}</div>`; return; }
          if (!waItems().length) { ib.innerHTML = `<div class="empty">No Aethel items are revealed to you yet.</div>`; return; }
          ib.innerHTML = `<input id="xq2" type="search" placeholder="Search Aethel items"><div id="xr" style="margin-top:8px"><div class="empty">Opening...</div></div>`;
          const go2 = () => {
            if (!waRows) return;
            const term = $("#xq2", el).value.trim();
            const list = term ? search(waRows, term, r => r.name + " " + r.cat + " " + (r.from || ""), 300) : waRows;
            $("#xr", el).innerHTML = waRowsHtml(list, !!term, waRows);
          };
          $("#xq2", el).addEventListener("input", go2);
          (waRows ? Promise.resolve() : waItemRows().then(r => { waRows = r; })).then(go2);
          return;
        }
        ib.innerHTML = `<div class="scrollx" style="margin-bottom:8px">${[["items", "Equipment"], ["magic", "Magic items"]].map(([k, l]) => `<button class="chip ${kind === k ? "on" : ""}" data-kind="${k}">${l}</button>`).join("")}</div>
          ${kind === "magic" ? chipRow([["", "Any rarity"]].concat(RARITIES.concat("Varies").map(r => [r, r])), rar, "rar") : ""}
          <input id="xq3" type="search" placeholder="Search ${kind === "magic" ? "magic items" : "weapons, armor, gear"}"><div id="xr" style="margin-top:8px"></div>`;
        const go3 = () => {
          const term = $("#xq3", el).value.trim();
          let src = SRD[kind]; if (kind === "magic" && rar) src = src.filter(x => rarityOf(x) === rar);
          const list = term ? search(src, term, x => x.n, 300) : src;
          const row = x => `<div class="li dc" style="--dc:${kind === "magic" ? "#b58cff" : itemColor({ kind: x.k, name: x.n, cat: equipCat(x) })}"><span class="t"><b>${esc(x.n)}</b><span class="mute">${esc(rulesLine(kind, x))}</span></span><button class="btn sm" data-srd="${esc(x.n)}">Add</button></div>`;
          $("#xr", el).innerHTML = groupHtml(kind === "magic" ? magicSections(list) : equipSections(list), row, !!term);
        };
        $("#xq3", el).addEventListener("input", go3); go3();
      };
      draw();
      el.addEventListener("click", async e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { mode = b.dataset.m; draw(); }
        if (b.dataset.kind) { kind = b.dataset.kind; draw(); }
        if (b.dataset.rar !== undefined) { rar = b.dataset.rar; draw(); }
        if (b.dataset.row !== undefined) { const r = waRows[int(b.dataset.row)]; b.disabled = true; try { await addItemFromRow(c, r); toast(r.name + " added."); b.outerHTML = `<span class="badge acc">Added</span>`; } catch (err) { b.disabled = false; toast(err.message, 3500); } }
        if (b.dataset.srd) { const x = SRD[kind].find(y => y.n === b.dataset.srd); addItemFromSrd(c, x); toast(x.n + " added."); b.outerHTML = `<span class="badge acc">Added</span>`; }
        if (b.dataset.wa) { b.disabled = true; b.textContent = "..."; try { const n = await addItemFromWa(c, b.dataset.wa); toast(n + " added."); b.outerHTML = `<span class="badge acc">Added</span>`; } catch (err) { b.disabled = false; b.textContent = "Add"; toast(err.message, 3500); } }
        if (b.dataset.addc !== undefined) {
          const n = $("#xn", el).value.trim(); if (!n) { toast("Give it a name."); return; }
          const it = { id: uid(), name: n, kind: $("#xk", el).value, qty: Math.max(1, int($("#xq", el).value, 1)), weight: num($("#xw", el).value, 0), cost: $("#xv", el).value.trim(), desc: $("#xd", el).value, src: "custom", equipped: false, attuned: false, charges: { cur: 0, max: 0 } };
          if (it.kind === "armor") Object.assign(it, { ac: 11, dx: "full" }); if (it.kind === "shield") it.ac = 2;
          c.items.push(it); saveNow(); close(); render(); setTimeout(() => viewItem(it.id), 260);
        }
      });
    },
  });
}
/* Aethel item rows grouped by their table ("Armor", "Melee weapons"...), each with its own Add. */
function waRowsHtml(list, open, all) {
  all = all || list;
  const cats = [...new Set(list.map(r => r.cat))];
  const row = r => `<div class="li dc" style="--dc:${itemColor({ kind: r.kind, name: r.name, cat: r.cat })}"><span class="t"><b>${esc(r.name)}</b><span class="mute">${esc(rowLine(r))}</span>${r.notes && !r.whole ? `<span class="mute rownote">${esc(r.notes)}</span>` : ""}</span><button class="btn sm" data-row="${all.indexOf(r)}">Add</button></div>`;
  return groupHtml(cats.map(k => [k, list.filter(r => r.cat === k), itemColor({ kind: (list.find(r => r.cat === k) || {}).kind, name: k, cat: k })]), row, open);
}
function addItemFromSrd(c, x) {
  const it = { id: uid(), name: x.n, kind: x.k, qty: 1, weight: x.w || 0, cost: x.$ || "", desc: x.d || x.hd || "", src: "srd", equipped: false, attuned: false, charges: { cur: 0, max: 0 } };
  if (x.k === "weapon") Object.assign(it, { dmg: x.dd, dmgType: x.dt, props: x.p, range: x.rg || "", versatile: x.d2 || "" });
  if (x.k === "armor") Object.assign(it, { ac: x.ac, dx: x.dx, stealthDis: !!x.sd });
  if (x.k === "shield") it.ac = x.ac || 2;
  if (x.k === "magic") Object.assign(it, { rarity: x.ra, needsAttune: !!x.at, desc: [x.hd, x.d].filter(Boolean).join("\n") });
  if (/arrow|bolt|needle|bullet/i.test(x.n) && /\(\d+\)|\d+$/.test(x.n)) it.qty = int((x.n.match(/(\d+)/) || [])[1], 20);
  c.items.push(it);
  if (x.k === "weapon") c.attacks.push(attackFromWeapon(x, it.id));
  saveNow();
}
async function addItemFromWa(c, id) {
  const meta = Codex.list.find(a => a.id === id) || { title: "Aethel item" };
  let art = await Codex.cached(id);
  if (!art) art = await Codex.fetch(id);
  const parts = articleParts(art);
  const facts = parts.facts.map(f => (f[0] ? f[0] + ": " : "") + f[1]).join("\n");
  const text = [parts.excerpt, facts, bbToText(art.content || "")].filter(Boolean).join("\n\n");
  c.items.push({ id: uid(), name: art.title || meta.title, kind: "aethel", qty: 1, weight: 0, cost: "", desc: text.slice(0, 6000), src: "wa", waId: id, url: art.url || meta.url || "", equipped: false, attuned: false, charges: { cur: 0, max: 0 } });
  saveNow();
  return art.title || meta.title;
}
function viewItem(id) {
  const c = State.char; const i = c.items.find(x => x.id === id); if (!i) return;
  const pinned = c.pins.some(p => p.id === i.id);
  const atk = c.attacks.find(a => a.itemId === i.id);
  openSheet(i.name, `<div class="chips">${[i.src === "wa" ? "Aethel" : i.src === "srd" ? "Rules" : "Your own", i.kind, i.rarity, i.cost].filter(Boolean).map(x => `<span class="badge acc" style="margin:0 6px 6px 0">${esc(x)}</span>`).join("")}</div>
    <label class="f">Name</label><input id="iName" value="${esc(i.name)}">
    <div class="grid3"><div><label class="f">Quantity</label><input id="iQty" inputmode="numeric" value="${i.qty}"></div><div><label class="f">Weight (lb)</label><input id="iW" inputmode="decimal" value="${i.weight}"></div><div><label class="f">Value</label><input id="iCost" value="${esc(i.cost || "")}"></div></div>
    ${i.kind === "armor" ? `<div class="grid2"><div><label class="f">Base AC</label><input id="iAc" inputmode="numeric" value="${i.ac}"></div><div><label class="f">Dexterity</label><select id="iDx">${[["full", "Full Dex"], ["max2", "Dex, max 2"], ["none", "No Dex"]].map(([v, l]) => `<option value="${v}" ${i.dx === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>` : ""}
    ${i.kind === "shield" ? `<label class="f">AC bonus</label><input id="iAc" inputmode="numeric" value="${i.ac}">` : ""}
    <div class="grid2"><div><label class="f">Extra AC while equipped</label><input id="iAcB" inputmode="numeric" value="${int(i.acBonus, 0)}"></div><div><label class="f">Charges (max)</label><input id="iChM" inputmode="numeric" value="${int(i.charges && i.charges.max, 0)}"></div></div>
    ${i.charges && i.charges.max ? `<div class="row" style="margin-top:10px"><b class="grow">Charges</b><div class="counter"><button class="btn" data-ch="-1">\u2212</button><span class="v" id="chv">${i.charges.cur}/${i.charges.max}</span><button class="btn" data-ch="1">+</button></div></div>` : ""}
    <label class="li"><span class="t">Equipped</span><input type="checkbox" id="iEq" ${i.equipped ? "checked" : ""}></label>
    <label class="li"><span class="t">Attuned</span><input type="checkbox" id="iAt" ${i.attuned ? "checked" : ""}></label>
    <label class="f">Description and notes</label><textarea id="iDesc">${esc(i.desc || "")}</textarea>
    <div class="btnrow">${i.url ? `<a class="btn sm" href="${esc(i.url)}" target="_blank" rel="noopener">Open on World Anvil</a>` : ""}${i.waId ? `<button class="btn sm" data-codex>Codex entry</button>` : ""}
      ${atk ? "" : `<button class="btn sm" data-atk>Make it an attack</button>`}<button class="btn sm" data-pin>${pinned ? "Unpin" : "Pin to quick bar"}</button><button class="btn sm danger" data-del>Delete</button></div>`, {
    footer: `<button class="btn primary" data-save>Save</button>`,
    mount: (el, close) => {
      const save = () => {
        i.name = $("#iName", el).value.trim() || i.name; i.qty = Math.max(0, int($("#iQty", el).value, 1)); i.weight = num($("#iW", el).value, 0); i.cost = $("#iCost", el).value.trim();
        if ($("#iAc", el)) i.ac = int($("#iAc", el).value, i.kind === "shield" ? 2 : 10);
        if ($("#iDx", el)) i.dx = $("#iDx", el).value;
        i.acBonus = int($("#iAcB", el).value, 0);
        const cm = Math.max(0, int($("#iChM", el).value, 0)); i.charges = i.charges || { cur: 0, max: 0 };
        if (cm !== i.charges.max) { i.charges.cur = cm; i.charges.max = cm; }
        i.equipped = $("#iEq", el).checked;
        const at = $("#iAt", el).checked;
        if (at && !i.attuned && c.items.filter(x => x.attuned).length >= 3) toast("That's more than 3 attuned items. Allowed if your table says so.", 3500);
        i.attuned = at; i.desc = $("#iDesc", el).value;
        saveNow();
      };
      $("[data-save]", el).onclick = () => { save(); close(); render(); };
      $$("[data-ch]", el).forEach(b => (b.onclick = () => { i.charges.cur = clamp(i.charges.cur + int(b.dataset.ch), 0, i.charges.max); $("#chv", el).textContent = `${i.charges.cur}/${i.charges.max}`; saveSoon(); }));
      const ab = $("[data-atk]", el); if (ab) ab.onclick = () => {
        save(); const a = { id: uid(), name: i.name, ability: "str", prof: true, hitBonus: 0, dmg: i.dmg || "1d6", dmgBonus: 0, addMod: true, dmgType: i.dmgType || "", range: i.range ? i.range + " ft" : "5 ft", notes: "", itemId: i.id };
        if (i.props && i.props.some(p => /finesse/i.test(p))) a.ability = "finesse"; else if (i.range) a.ability = "dex";
        c.attacks.push(a); saveNow(); close(); go("actions"); setTimeout(() => editAttack(a.id), 260);
      };
      const cb = $("[data-codex]", el); if (cb) cb.onclick = () => viewArticle(i.waId);
      $("[data-pin]", el).onclick = () => { save(); togglePin("item", i.id); close(); render(); };
      $("[data-del]", el).onclick = async () => {
        if (await confirmBox("Delete " + i.name + "?", atk ? "Its attack is removed too." : "It comes out of your inventory.", "Delete", true)) {
          c.items = c.items.filter(x => x.id !== i.id); c.attacks = c.attacks.filter(a => a.itemId !== i.id); unpin(i.id); saveNow(); close(); render();
        }
      };
    },
  });
}

/* ---------------- Codex views ---------------- */
async function viewArticle(id) {
  const meta = Codex.list.find(a => a.id === id) || { title: "Codex entry" };
  const s = openSheet(meta.title, `<div id="art"><div class="empty">Opening...</div></div>`);
  const el = $("#art", s.el);
  let art = await Codex.cached(id); let note = "";
  if (!art || (navigator.onLine !== false && Date.now() - (art._savedAt || 0) > 6 * 3600e3 && WA.ready())) {
    try { art = await Codex.fetch(id); } catch (e) {
      if (e.hidden) { await Codex.forget(id); el.innerHTML = `<div class="empty">${sigilSvg("moon")}<p>This one isn't revealed to you yet.</p></div>`; return; }
      if (!art) { el.innerHTML = `<div class="empty"><p>${esc(e.message)}</p></div>`; return; }
      note = "Showing the copy saved on this phone.";
    }
  }
  const p = articleParts(art);
  // Item lists (tables of armor, weapons, gear) show like the gear picker, each row with its own Add.
  const rows = State.char && ITEM_CLASSES.includes(art.entityClass || meta.cls) ? tableItems(art).map(r => Object.assign(r, { waId: id, url: art.url || meta.url || "", from: meta.title })) : [];
  if (rows.length) p.body = p.body.replace(/<table>[\s\S]*?<\/table>/g, "").replace(/<h[345]>[^<]*<\/h[345]>\s*(?=<h[345]>|$)/g, "");
  el.innerHTML = `${p.cover ? `<img class="cover" src="${esc(p.cover)}" alt="" onerror="this.remove()">` : p.coverId ? `<span class="waimgph cover" data-img="${esc(p.coverId)}"></span>` : ""}
    <div class="chips">${[clsName(art.entityClass || meta.cls), meta.cat].filter(Boolean).map(x => `<span class="badge acc" style="margin:0 6px 6px 0">${esc(x)}</span>`).join("")}</div>
    ${p.excerpt ? `<p class="prose" style="color:var(--accent2);font-family:var(--font);font-style:italic">${esc(p.excerpt)}</p>` : ""}
    ${p.facts.length ? `<div class="card"><dl class="facts">${p.facts.map(f => `<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join("")}</dl></div>` : ""}
    ${rows.length ? `<div class="card"><h2>Items <small class="grow"></small><small>${rows.length}</small></h2><input id="arq" type="search" placeholder="Search these items"><div id="arows" style="margin-top:8px">${waRowsHtml(rows, false, rows)}</div></div>` : ""}
    <div class="prose">${p.body}</div>
    ${p.sections.map(([k, v]) => `<h3 style="color:var(--accent);font-size:1rem;margin:16px 0 6px">${esc(k)}</h3><div class="prose">${v}</div>`).join("")}
    ${note ? `<p class="small mute">${note}</p>` : `<p class="small mute">Saved on this phone ${ago(art._savedAt || Date.now())}.</p>`}
    <div class="btnrow">${State.char ? `<button class="btn primary" data-additem>Add to inventory</button>` : ""}${art.url ? `<a class="btn" href="${esc(art.url)}" target="_blank" rel="noopener">Open on World Anvil</a>` : ""}</div>`;
  Images.fill(el);
  const b = $("[data-additem]", el);
  if (b && (!ITEM_CLASSES.includes(art.entityClass || meta.cls) || rows.length)) b.remove();
  if (rows.length) {
    $("#arq", el).addEventListener("input", e => { const t = e.target.value.trim(); $("#arows", el).innerHTML = waRowsHtml(t ? search(rows, t, r => r.name + " " + r.cat, 300) : rows, !!t, rows); });
    $("#arows", el).addEventListener("click", async e => { const x = e.target.closest("[data-row]"); if (!x) return; const r = rows[int(x.dataset.row)]; x.disabled = true; await addItemFromRow(State.char, r); toast(r.name + " added to your inventory."); x.outerHTML = `<span class="badge acc">Added</span>`; });
  }
  if (b) b.onclick = async () => { b.disabled = true; try { const n = await addItemFromWa(State.char, id); toast(n + " added to your inventory."); b.textContent = "Added"; } catch (e) { b.disabled = false; toast(e.message, 3500); } };
}
function viewRules(kind, name) {
  const x = SRD[kind].find(y => y.n === name); if (!x) return;
  let facts = [], body = esc(x.d || "").replace(/\n/g, "<br><br>");
  if (kind === "spells") { facts = [["Level", x.l ? x.l : "Cantrip"], ["School", x.sc], ["Casting time", x.t], ["Range", x.r], ["Components", x.c + (x.m ? " (" + x.m + ")" : "")], ["Duration", (x.co ? "Concentration, " : "") + x.du], ["Classes", x.cl.join(", ")]]; if (x.h) body += `<p><b>At higher levels.</b> ${esc(x.h)}</p>`; }
  if (kind === "items") facts = [["Type", x.wc || x.ak || x.gc || x.k], ["Damage", x.dd ? x.dd + " " + x.dt.toLowerCase() + (x.d2 ? " (" + x.d2 + " two-handed)" : "") : ""], ["AC", x.ac ? (x.k === "shield" ? "+" : "") + x.ac + (x.dx === "full" ? " + Dex" : x.dx === "max2" ? " + Dex (max 2)" : "") : ""], ["Properties", (x.p || []).join(", ")], ["Mastery", x.ms], ["Range", x.rg], ["Weight", x.w ? x.w + " lb" : ""], ["Cost", x.$]];
  if (kind === "magic") { facts = [["Type", x.mc], ["Rarity", x.ra], ["Attunement", x.at ? "Required" : ""]]; body = `<p><i>${esc(x.hd)}</i></p>` + body; }
  openSheet(x.n, `<dl class="facts">${facts.filter(f => f[1]).map(f => `<dt>${f[0]}</dt><dd>${esc(f[1])}</dd>`).join("")}</dl><div class="prose" style="margin-top:10px">${body}</div>`, {
    footer: State.char && !["conditions", "mastery"].includes(kind) ? `<button class="btn primary" data-add>${kind === "spells" ? "Add to my spells" : "Add to inventory"}</button>` : "",
    mount: (el, close) => { const b = $("[data-add]", el); if (b) b.onclick = () => {
      const c = State.char;
      if (kind === "spells") c.spells.list.push(spellFromSrd(x)); else addItemFromSrd(c, x);
      saveNow(); toast(x.n + " added."); close();
    }; },
  });
}

/* ---------------- World Anvil settings ---------------- */
function waSettings() {
  const s = State.settings;
  openSheet("World Anvil", `
    <p class="small" style="margin-top:0">Manaslate reads the Aethel World Anvil with <b>your own</b> World Anvil account. You only see what your game master has shared with you. Your token stays on this phone and is never in backups.</p>
    <label class="f">Campaign relay (from your game master's invite link)</label><input id="wr" value="${esc(s.relay || DEFAULT_RELAY)}" placeholder="https://... or paste the whole invite link" autocomplete="off" autocapitalize="off">
    <label class="f">Your World Anvil API token</label><input id="wt" type="password" value="${esc(s.waToken)}" placeholder="Paste your token" autocomplete="off" autocapitalize="off" spellcheck="false">
    <p class="small mute">To make a token: sign in at worldanvil.com, open your account menu, find <b>API tokens</b> (User API Tokens), create one, then copy it here.</p>
    <div class="btnrow"><button class="btn primary" data-test>Save and test</button>${s.waToken ? `<button class="btn danger" data-forget>Remove token</button>` : ""}</div>
    <div id="wres" class="small" style="margin-top:10px"></div>
    <div class="card" style="margin-top:16px"><h2>Game master tools</h2><p class="small" style="margin-top:0">With your own token saved above, list your worlds to get the Aethel world id for the relay, then make the invite link for your players.</p>
      <div class="btnrow"><button class="btn sm" data-worlds>Find my worlds</button><button class="btn sm" data-invite>Make player invite link</button><button class="btn sm" data-export>Export Codex list</button><button class="btn sm danger" data-clear>Clear Codex on this phone</button></div><div id="gm" class="small" style="margin-top:8px"></div></div>`, {
    onClose: () => render(),
    mount: (el) => {
      const res = $("#wres", el);
      const store = () => {
        let r = $("#wr", el).value.trim();
        const m = /[#&?]relay=([^&]+)/.exec(r); if (m) r = decodeURIComponent(m[1]);
        if (r && !/^https:\/\//.test(r)) { res.innerHTML = `<span style="color:var(--danger)">The relay address should start with https://</span>`; return false; }
        s.relay = r.replace(/\/+$/, ""); s.waToken = $("#wt", el).value.trim(); saveSettings(); setRelayHost();
        return true;
      };
      $("[data-test]", el).onclick = async () => {
        if (!store()) return;
        res.textContent = "Checking...";
        try {
          const me = await WA.identity(); s.waUser = me.username || me.title || ""; saveSettings();
          const info = await WA.relayInfo();
          res.innerHTML = `<span style="color:var(--ok)">Connected as <b>${esc(s.waUser || "you")}</b>.</span> ${info && info.world ? "Campaign world is set: go to the Codex and tap Sync." : "The relay has no campaign world yet (game master step)."}`;
        } catch (e) { res.innerHTML = `<span style="color:var(--danger)">${esc(e.message)}</span>`; }
      };
      const fb = $("[data-forget]", el); if (fb) fb.onclick = () => { s.waToken = ""; s.waUser = ""; saveSettings(); $("#wt", el).value = ""; res.textContent = "Token removed from this phone."; };
      $("[data-worlds]", el).onclick = async () => {
        if (!store()) return; const gm = $("#gm", el); gm.textContent = "Looking...";
        try {
          const me = await WA.identity(); const worlds = await WA.myWorlds(me.id);
          gm.innerHTML = worlds.length ? worlds.map(w => `<div class="card" style="padding:10px;margin:6px 0"><b>${esc(w.title)}</b><br><span class="mute">World id:</span> <code style="user-select:all">${esc(w.id)}</code></div>`).join("") + `<p>Put the Aethel world id in the relay's WORLD_ID setting (see the relay steps).</p>` : "No worlds on this account.";
        } catch (e) { gm.innerHTML = `<span style="color:var(--danger)">${esc(e.message)}</span>`; }
      };
      $("[data-invite]", el).onclick = async () => {
        if (!store()) return; const gm = $("#gm", el);
        if (!s.relay) { gm.textContent = "Add the relay address first."; return; }
        const link = "https://epsilon660.github.io/Manaslate-iphone/#relay=" + encodeURIComponent(s.relay);
        gm.innerHTML = `<p>Send this to your players. On iPhone it opens Manaslate with the relay set; on Android they paste it in the relay box above.</p><input readonly value="${esc(link)}" onclick="this.select()">`;
        try { await navigator.clipboard.writeText(link); toast("Invite link copied."); } catch (e) { /* manual copy */ }
      };
      $("[data-export]", el).onclick = () => {
        if (!Codex.list.length) { toast("Sync the Codex first."); return; }
        saveTextFile(`Manaslate Codex list ${new Date().toISOString().slice(0, 10)}.json`, codexExport(), "The Codex list has every article's title, group, nation and links (no token, nothing hidden). Send it to whoever is sorting the Codex.");
      };
      $("[data-clear]", el).onclick = async () => { if (await confirmBox("Clear the Codex?", "Removes the synced Aethel articles from this phone. Sync again to get them back.", "Clear", true)) { await Codex.clearAll(); toast("Codex cleared."); } };
    },
  });
}
function setRelayHost() {
  if (!IS_ANDROID || !window.AndroidBridge.setRelayHost) return;
  try { window.AndroidBridge.setRelayHost(new URL(WA.relay()).host); } catch (e) { /* no relay */ }
}

/* ---------------- Theme studio and layout ---------------- */
function themeStudio() {
  const c = State.char;
  const start = deepCopy((c && c.theme) || State.settings.globalTheme || { preset: "glowstone" });
  let t = Object.assign({}, currentTheme(), start);
  const preview = () => { if (c) c.theme = t; else State.settings.globalTheme = t; applyTheme(); renderHero(); };
  const body = () => `${tipHtml("theme")}
    ${[["Looks of Aethel", k => !NATION_THEMES.includes(k)], ["Nations of Vel'Zheran", k => NATION_THEMES.includes(k)]].map(([h, pick]) => `<h3 style="color:var(--accent);margin:12px 0 8px">${h}</h3>
    <div class="presets">${Object.entries(PRESETS).filter(([k]) => pick(k)).map(([k, p]) => `<button class="preset ${t.preset === k ? "on" : ""}" data-p="${k}" style="background:${p.card};color:#eef;border-color:${t.preset === k ? p.accent : "transparent"}"><b style="color:${p.accent};font-family:${(FONTS[p.font] || FONTS.serif)[1]}">${p.name}</b><div class="sw"><i style="background:${p.accent}"></i><i style="background:${p.accent2}"></i><i style="background:${p.bg};border:1px solid #fff3"></i></div></button>`).join("")}</div>`).join("")}
    <h3 style="color:var(--accent);margin:18px 0 8px">Colors</h3>
    <div class="grid3"><div><label class="f">Main glow</label><input type="color" data-t="accent" value="${t.accent}"></div><div><label class="f">Second color</label><input type="color" data-t="accent2" value="${t.accent2}"></div><div><label class="f">Background</label><input type="color" data-t="bg" value="${t.bg}"></div></div>
    <p class="small mute">Backgrounds always stay dark. Light picks are deepened automatically.</p>
    <label class="li"><span class="t"><b>Nations in their own colors</b><span class="mute">Codex tiles, pages and filters use each nation's map color, whatever this theme is.</span></span><input type="checkbox" id="nColors" ${State.settings.nationColors !== false ? "checked" : ""}></label>
    <div class="grid2"><div><label class="f">Font</label><select data-t="font">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}" ${t.font === k ? "selected" : ""}>${f[0]}</option>`).join("")}</select><div class="small mute" style="font-family:var(--font);margin-top:4px;font-size:1rem">By rail and rune</div></div>
    <div><label class="f">Panels</label><select data-t="style">${Object.entries(STYLES).map(([k, l]) => `<option value="${k}" ${t.style === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div><label class="f">Texture</label><select data-t="texture">${[["none", "None"], ["glyphs", "Glyphwork"], ["rails", "Manarail lines"], ["circuit", "Arcane circuitry"], ["embers", "Arcflame embers"], ["veins", "Corruption veins"], ["stars", "Moonlit stars"]].map(([k, l]) => `<option value="${k}" ${t.texture === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div><label class="f">Spacing</label><select data-t="density"><option value="comfortable" ${t.density !== "compact" ? "selected" : ""}>Comfortable</option><option value="compact" ${t.density === "compact" ? "selected" : ""}>Compact</option></select></div></div>
    <label class="f">Corner roundness</label><input type="range" min="0" max="26" data-t="radius" value="${t.radius}">
    <label class="f">Glow strength</label><input type="range" min="0" max="100" data-t="glow" value="${t.glow}">
    <h3 style="color:var(--accent);margin:18px 0 8px">Sigil and motto</h3>
    <div class="sigils">${Object.keys(SIGILS).map(k => `<button class="sigil ${t.sigil === k ? "on" : ""}" data-s="${k}">${sigilSvg(k)}</button>`).join("")}</div>
    <label class="f">Motto under your name</label><input data-t="motto" value="${esc(t.motto || "")}" placeholder="By rail and rune">
    ${c ? `<div class="btnrow"><button class="btn sm" data-act2="portrait">Choose a portrait photo</button>${c.portrait ? `<button class="btn sm danger" data-act2="noportrait">Remove portrait</button>` : ""}</div>` : ""}`;
  const s = openSheet("Theme studio", body(), {
    footer: `${c ? `<button class="btn" data-all>Use for all characters</button>` : ""}<button class="btn primary" data-done>Done</button>`,
    onClose: () => { saveNow(); saveSettings(); render(); },
    mount: (el, close) => {
      const sb = $(".sb", el);
      const redraw = () => { const y = sb.scrollTop; sb.innerHTML = body(); sb.scrollTop = y; };
      el.addEventListener("input", e => { const k = e.target.dataset.t; if (!k) return; t[k] = e.target.type === "range" ? int(e.target.value) : e.target.value; preview(); });
      el.addEventListener("change", e => { if (e.target.dataset.t) saveSoon(); if (e.target.id === "nColors") { State.settings.nationColors = e.target.checked; saveSettings(); } });
      el.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.p) { const p = PRESETS[b.dataset.p]; t = Object.assign({}, t, p, { preset: b.dataset.p }); delete t.name; preview(); redraw(); }
        if (b.dataset.s) { t.sigil = b.dataset.s; preview(); redraw(); }
        if (b.dataset.act2 === "portrait") pickPortrait(() => redraw());
        if (b.dataset.act2 === "noportrait") { c.portrait = ""; saveNow(); renderHero(); redraw(); }
        if (b.dataset.act === "tipOk" || b.dataset.act === "tipsOff") setTimeout(redraw, 0);
      });
      $("[data-done]", el).onclick = close;
      const all = $("[data-all]", el);
      if (all) all.onclick = () => { State.settings.globalTheme = deepCopy(t); for (const ch of State.chars) ch.theme = null; toast("Theme set for every character."); close(); };
    },
  });
  return s;
}
function layoutSheet() { closeAllSheets(); layoutEdit = true; currentTab = "sheet"; window.scrollTo(0, 0); renderTabs(); render(); }
/* Portrait: shrunk on the phone to a small square JPEG, kept with the character. */
function pickPortrait(after) {
  const c = State.char; if (!c) return;
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const img = new Image(); const url = URL.createObjectURL(f);
    img.onload = () => {
      const S = 256; const cv = document.createElement("canvas"); cv.width = cv.height = S;
      const k = Math.max(S / img.width, S / img.height); const w = img.width * k, h = img.height * k;
      cv.getContext("2d").drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
      c.portrait = cv.toDataURL("image/jpeg", .82); URL.revokeObjectURL(url); saveNow(); renderHero(); if (after) after();
    };
    img.onerror = () => toast("That picture couldn't be opened.");
    img.src = url;
  };
  inp.click();
}

/* ---------------- Dice tray ---------------- */
function openDice() {
  const pool = {}; let modv = 0;
  const body = () => `${tipHtml("dice")}
    <div class="seg" style="margin-bottom:10px">${[["normal", "Normal"], ["adv", "Advantage"], ["dis", "Disadvantage"]].map(([k, l]) => `<button class="${rollMode() === k ? "on" : ""}" data-mode="${k}">${l}</button>`).join("")}</div>
    <div class="dicegrid">${[4, 6, 8, 10, 12, 20, 100].map(d => `<button class="die ${pool[d] ? "on" : ""}" data-die="${d}">${pool[d] ? pool[d] : ""}d${d}</button>`).join("")}<button class="die" data-clear>Clear</button></div>
    <div class="row" style="margin-top:10px"><span class="grow">Modifier</span><div class="counter"><button class="btn" data-m="-1">\u2212</button><span class="v">${sgn(modv)}</span><button class="btn" data-m="1">+</button></div></div>
    <label class="f">Or type a roll</label><input id="dx" placeholder="2d6+3, 4d6kh3, d20" value="${esc(exprOf())}" autocomplete="off" autocapitalize="off">
    <button class="btn primary block" style="margin-top:10px" data-roll>Roll</button>
    <h3 style="color:var(--accent);margin:18px 0 6px">Recent rolls</h3>
    ${State.log.length ? State.log.slice(0, 30).map(l => `<div class="logli"><b style="color:${l.crit ? "var(--ok)" : l.fumble ? "var(--danger)" : "var(--text)"}">${l.total}</b><div class="grow"><div>${esc(l.label)}</div><div class="mute small">${esc(l.detail)} \u00b7 ${new Date(l.t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</div></div></div>`).join("") + `<button class="btn sm ghost" data-clearlog style="margin-top:8px">Clear the list</button>` : `<p class="small mute">Nothing rolled yet.</p>`}`;
  const exprOf = () => { const p = Object.entries(pool).filter(([, n]) => n).map(([d, n]) => `${n}d${d}`).join("+"); return p ? p + (modv ? (modv > 0 ? "+" : "-") + Math.abs(modv) : "") : ""; };
  openSheet("Dice", body(), {
    mount: (el) => {
      const sb = $(".sb", el); const redraw = () => { sb.innerHTML = body(); };
      el.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.mode) { State.settings.rollMode = b.dataset.mode; saveSettings(); redraw(); }
        if (b.dataset.die) { pool[b.dataset.die] = (pool[b.dataset.die] || 0) + 1; redraw(); }
        if (b.dataset.clear !== undefined) { for (const k of Object.keys(pool)) delete pool[k]; modv = 0; redraw(); }
        if (b.dataset.m) { modv += int(b.dataset.m); redraw(); }
        if (b.dataset.roll !== undefined) {
          const ex = $("#dx", el).value.trim() || exprOf() || "1d20";
          const isD20 = /^1?d20([+-]\d+)?$/i.test(ex.replace(/\s/g, ""));
          if (doRoll(ex, ex, { d20: isD20 })) redraw();
        }
        if (b.dataset.clearlog !== undefined) { State.log = []; saveLog(); redraw(); }
        if (b.dataset.act === "tipOk" || b.dataset.act === "tipsOff") setTimeout(redraw, 0);
      });
    },
  });
}

/* ---------------- HP, rests and the rest of the sheet actions ---------------- */
function changeHp(kind) {
  const c = State.char;
  const titles = { dmg: "Take damage", heal: "Heal", temp: "Temporary hit points" };
  askNumber(titles[kind], kind === "temp" ? "Temporary HP (replaces the current amount)" : "How much?", "", v => {
    const n = Math.max(0, int(v, 0)); if (!n && kind !== "temp") return;
    if (kind === "dmg") {
      let left = n; const t = Math.min(c.hp.temp, left); c.hp.temp -= t; left -= t;
      const was = c.hp.cur; c.hp.cur = Math.max(0, c.hp.cur - left);
      if (was > 0 && c.hp.cur === 0) toast("Down to 0 HP. Death saves are on your sheet.", 3500);
      if (was === 0 && left > 0) { c.death.f = Math.min(3, c.death.f + 1); toast("Damage at 0 HP: one death save failure."); }
    } else if (kind === "heal") {
      if (c.hp.cur === 0) c.death = { s: 0, f: 0 };
      c.hp.cur = Math.min(c.hp.max, c.hp.cur + n);
    } else c.hp.temp = n;
    buzz(); saveNow(); render();
  });
}
function shortRest() {
  const c = State.char; const hd = hitDice(c);
  const left = Object.entries(hd).filter(([, v]) => v.max - v.used > 0);
  openSheet("Short rest", `<p class="small" style="margin-top:0">Spend hit dice to heal (each roll adds your Constitution modifier, ${sgn(abMod(c, "con"))}). Pact slots and short-rest trackers come back when you finish.</p>
    <div class="list">${left.length ? left.map(([d, v]) => `<div class="li"><span class="t"><b>d${d}</b><span class="mute">${v.max - v.used} of ${v.max} left</span></span><button class="btn sm" data-hd="${d}">Spend one</button></div>`).join("") : `<p class="mute small">No hit dice left.</p>`}</div>
    <p id="hpnow" class="small" style="margin-top:10px">HP ${c.hp.cur} / ${c.hp.max}</p>`, {
    footer: `<button class="btn primary" data-done>Finish short rest</button>`,
    mount: (el, close) => {
      el.addEventListener("click", e => {
        const b = e.target.closest("button[data-hd]"); if (!b) return;
        const d = b.dataset.hd; const h = hitDice(c)[d]; if (h.max - h.used <= 0) return;
        const r = rollExpr("1d" + d); const heal = Math.max(0, r.total + abMod(c, "con"));
        c.hdUsed[d] = int(c.hdUsed[d], 0) + 1; c.hp.cur = Math.min(c.hp.max, c.hp.cur + heal);
        logRoll("Hit die d" + d, r); showRoll("Hit die (d" + d + sgn(abMod(c, "con")) + ")", [{ k: "Healed", r: Object.assign({}, r, { total: heal }) }]);
        const nl = hitDice(c)[d]; b.closest(".li").querySelector(".mute").textContent = `${nl.max - nl.used} of ${nl.max} left`;
        if (nl.max - nl.used <= 0) b.disabled = true;
        $("#hpnow", el).textContent = `HP ${c.hp.cur} / ${c.hp.max}`; saveSoon();
      });
      $("[data-done]", el).onclick = () => {
        c.spells.pactUsed = 0; c.trackers.forEach(t => { if (t.reset === "short") t.cur = t.max; });
        saveNow(); close(); render(); toast("Short rest finished.");
      };
    },
  });
}
async function longRest() {
  const c = State.char;
  if (!(await confirmBox("Long rest", "HP back to full, all spell slots back, half your hit dice back, trackers reset and one level of exhaustion removed.", "Take a long rest"))) return;
  c.hp.cur = c.hp.max; c.hp.temp = 0; c.death = { s: 0, f: 0 }; c.spells.used = {}; c.spells.pactUsed = 0;
  const hd = hitDice(c); let regain = Math.max(1, Math.floor(totalLevel(c) / 2));
  for (const d of Object.keys(hd).sort((a, b) => b - a)) { const back = Math.min(regain, int(c.hdUsed[d], 0)); c.hdUsed[d] = int(c.hdUsed[d], 0) - back; regain -= back; }
  c.trackers.forEach(t => { if (t.reset !== "none") t.cur = t.max; });
  c.exhaustion = Math.max(0, c.exhaustion - 1);
  saveNow(); render(); toast("Long rest finished. Ready for the road.");
}
function editTracker(id) {
  const c = State.char; let t = c.trackers.find(x => x.id === id); const isNew = !t;
  if (!t) t = { id: uid(), name: "", cur: 1, max: 1, reset: "long" };
  const pinned = c.pins.some(p => p.id === t.id);
  openSheet(isNew ? "New tracker" : t.name, `<label class="f">Name</label><input id="tn" value="${esc(t.name)}" placeholder="Rage, Ki, Glowstone cell...">
    <div class="grid2"><div><label class="f">Maximum</label><input id="tm" inputmode="numeric" value="${t.max}"></div><div><label class="f">Resets on</label><select id="tr">${[["short", "Short rest"], ["long", "Long rest"], ["none", "Never"]].map(([v, l]) => `<option value="${v}" ${t.reset === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
    ${isNew ? "" : `<div class="btnrow"><button class="btn sm" data-pin>${pinned ? "Unpin" : "Pin to quick bar"}</button><button class="btn sm danger" data-del>Delete</button></div>`}`, {
    footer: `<button class="btn primary" data-save>Save</button>`,
    mount: (el, close) => {
      $("[data-save]", el).onclick = () => {
        t.name = $("#tn", el).value.trim() || "Tracker"; const m = Math.max(1, int($("#tm", el).value, 1));
        if (isNew) t.cur = m; else t.cur = Math.min(t.cur, m); t.max = m; t.reset = $("#tr", el).value;
        if (isNew) c.trackers.push(t); saveNow(); close(); render();
      };
      const pb = $("[data-pin]", el); if (pb) pb.onclick = () => { togglePin("tracker", t.id); close(); render(); };
      const db = $("[data-del]", el); if (db) db.onclick = () => { c.trackers = c.trackers.filter(x => x.id !== t.id); unpin(t.id); saveNow(); close(); render(); };
    },
  });
}

/* ---------------- Backup ---------------- */
/* Saves or shares a text file: Documents/Manaslate on Android, the share sheet or a download elsewhere. */
function saveTextFile(name, text, note) {
  if (IS_ANDROID) {
    let r = {}; try { r = JSON.parse(window.AndroidBridge.saveBackup(name, text)); } catch (e) { r = { ok: false, error: String(e) }; }
    toast(r.ok ? "Saved to " + (r.where || "Documents/Manaslate") + "." : "Saving failed: " + (r.error || "unknown"), 4000); return;
  }
  const file = new File([text], name, { type: "application/json" });
  openSheet("Export", `<p class="prose" style="margin-top:0">${esc(note || "")} (${Math.ceil(text.length / 1024)} KB)</p>`, {
    footer: `<button class="btn" data-dl>Download</button><button class="btn primary" data-share>Share or save</button>`,
    mount: (el, close) => {
      $("[data-share]", el).onclick = async () => { if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); close(); } catch (e) { if (e.name !== "AbortError") toast("Sharing didn't work. Try Download."); } } else toast("Sharing isn't available here. Use Download."); };
      $("[data-dl]", el).onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); close(); };
    },
  });
}
async function backup() {
  await saveNow();
  const text = makeBackup();
  const name = `Manaslate backup ${new Date().toISOString().slice(0, 10)}.json`;
  if (IS_ANDROID) {
    let r = {}; try { r = JSON.parse(window.AndroidBridge.saveBackup(name, text)); } catch (e) { r = { ok: false, error: String(e) }; }
    if (r.ok) { State.settings.lastBackup = Date.now(); saveSettings(); render(); toast("Saved to " + (r.where || "Documents/Manaslate") + ".", 3500); }
    else toast("Backup failed: " + (r.error || "unknown"), 4000);
    return;
  }
  const file = new File([text], name, { type: "application/json" });
  openSheet("Back up", `<p class="prose" style="margin-top:0">Your backup is ready (${Math.ceil(text.length / 1024)} KB, ${State.chars.length} character${State.chars.length === 1 ? "" : "s"}). Save it to Files, iCloud Drive or send it to yourself.</p>`, {
    footer: `<button class="btn" data-dl>Download</button><button class="btn primary" data-share>Share or save</button>`,
    mount: (el, close) => {
      const done = () => { State.settings.lastBackup = Date.now(); saveSettings(); render(); };
      $("[data-share]", el).onclick = async () => {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: name }); done(); close(); toast("Backup saved."); } catch (e) { if (e.name !== "AbortError") toast("Sharing didn't work. Try Download."); }
        } else toast("Sharing isn't available here. Use Download.");
      };
      $("[data-dl]", el).onclick = () => {
        const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); done(); close();
      };
    },
  });
}
function restoreBackup() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    let o; try { o = readBackup(await f.text()); } catch (e) { toast(e.message, 3500); return; }
    const ok = await confirmBox("Restore this backup?", `It has ${o.chars.length} character${o.chars.length === 1 ? "" : "s"} from ${esc(String(o.saved || "").slice(0, 10))}. Everything on this phone is replaced. Your World Anvil token stays.`, "Restore", true);
    if (!ok) return;
    applyBackup(o); await saveNow(); closeAllSheets(); applyTheme(); go("sheet"); toast("Backup restored.");
  };
  inp.click();
}

/* ---------------- Guide ---------------- */
function guide() {
  openSheet("How to use Manaslate", `<div class="guide">
    <p>Manaslate is your character sheet, dice and Aethel Codex in one app. It works with no signal; only syncing the Codex needs internet.</p>
    <h3>Getting started</h3><ul><li>Create a character, then tap the pencil at the top to set classes, ability scores, saving throws and skills.</li><li>Bonuses, proficiency, spell save DC, spell slots, AC from your armor and passive scores are all worked out for you.</li></ul>
    <h3>Rolling</h3><ul><li>Tap an ability for a check, a save or skill to roll it, or the initiative box.</li><li>On Actions, tap Hit to roll the attack and its damage together. A natural 20 doubles the damage dice. Tap Damage to roll damage on its own.</li><li>Attacks, spells and healing play a short effect and sound for their damage type. Turn either off in More.</li><li>The round d20 button opens the dice tray: build any roll, set advantage or disadvantage, and see recent rolls.</li></ul>
    <h3>Hit points and rests</h3><ul><li>Damage uses temporary HP first. At 0 HP, death saves appear on your sheet.</li><li>Short rest: spend hit dice to heal; pact slots and short-rest trackers come back. Long rest: full HP, all slots, half your hit dice, trackers reset, one level of exhaustion removed.</li></ul>
    <h3>Spells</h3><ul><li>Add spells from the rules or make your own (glyphwork, item spells). Tap the pip to mark prepared. The spell list is grouped by level and starts on your class.</li><li>Cast picks a slot, spends it and rolls the damage or spell attack.</li><li>Tap a row of slots to spend one (Undo shows for a moment). When a level is empty, tap Refill. A long rest refills everything.</li></ul>
    <h3>Gear</h3><ul><li>Add from the rules, from the Aethel Codex, or your own. Weapons from the rules become attacks automatically.</li><li>Equip armor and shields to set your AC. Set charges on wands and glowstone cells. Pin anything you use often to the quick bar.</li><li>Your inventory is grouped by kind and color coded. Swipe an item left to delete it; Undo shows for a few seconds. Lowering a count below 1 does the same.</li><li>Aethel price lists (armor, weapons, gear tables) are split into separate items, each with its own Add.</li></ul>
    <h3>The Aethel Codex</h3><ul><li>Your game master sends an invite link. Open it (iPhone) or paste it in More > World Anvil (Android).</li><li>Make a personal API token on World Anvil and paste it in the same place. It stays on your phone.</li><li>Tap Sync in the Codex. You only get what World Anvil lets your account see, so secrets stay secret until they're revealed.</li><li>Sync reads every article you can see and keeps it on your phone, so the Codex works with no signal.</li><li>Browse by group (Places, People, Factions, Items...). Inside a group, tap filters to narrow it: Places filter by nation, region and terrain, and filters combine.</li><li>Nations have their own pages with everything tied to them, in their map colors. History opens with a timeline and the important documents.</li><li>Underlined names inside an article open that article. Items can go straight into your inventory.</li></ul>
    <h3>Make it yours</h3><ul><li>More > Theme studio: faction looks, your own colors, font, panels, texture, glow, sigil, motto and portrait. Each character can have its own look.</li><li>Arrange sheet (More, or the bottom of the Sheet): drag sections by the \u2630 handle, make them Full or Half width or Folded to a title, and hide what you don't use.</li></ul>
    <h3>From a paper sheet</h3><ul><li>New character > Fill in from a photo, or a character's menu > Update from a photo. Lay the sheet flat in good light.</li><li>The app reads the printed labels and the handwriting next to them on your phone. Handwriting is often misread, so you check every value next to the photo before saving.</li></ul>
    <h3>Backups</h3><ul><li>Everything lives only on this phone. More > Backup saves one file with every character${IS_ANDROID ? " to Documents/Manaslate" : " (Share or Download)"}. Restore works on iPhone and Android.</li>${IS_ANDROID ? "" : "<li>Deleting the Home Screen icon erases the app's data on iPhone, so back up first.</li>"}</ul>
    ${IS_ANDROID ? "" : `<h3>Install on iPhone</h3><ul><li>Open this page in Safari, tap Share, then Add to Home Screen. Open Manaslate from the icon from then on.</li></ul>`}</div>`);
}

/* ---------------- Clicks and inputs ---------------- */
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  if (b.closest(".sheet") && !["tipOk", "tipsOff", "waView"].includes(b.dataset.act)) return; // sheets handle their own buttons
  const c = State.char; const id = b.dataset.id; const k = b.dataset.k;
  switch (b.dataset.act) {
    case "tipOk": State.settings.tipsSeen[k] = true; saveSettings(); if (!b.closest(".sheet")) render(); else b.closest(".tip").remove(); break;
    case "tipsOff": State.settings.tipsOff = true; saveSettings(); if (!b.closest(".sheet")) render(); else b.closest(".tip").remove(); break;
    case "tipsAgain": State.settings.tipsOff = false; State.settings.tipsSeen = {}; saveSettings(); toast("Tips will show again on each screen."); break;
    case "newChar": newCharFlow(); break;
    case "editChar": editCharacter(); break;
    case "portrait": pickPortrait(); break;
    case "hpDmg": changeHp("dmg"); break;
    case "hpHeal": changeHp("heal"); break;
    case "hpTemp": changeHp("temp"); break;
    case "hpSet": askNumber("Current HP", "Current hit points", c.hp.cur, v => { c.hp.cur = clamp(int(v, c.hp.cur), 0, c.hp.max); saveNow(); render(); }); break;
    case "rollInit": doRoll("Initiative", "1d20" + (initiative(c) >= 0 ? "+" : "") + initiative(c), { d20: true }); break;
    case "inspire": c.inspiration = !c.inspiration; saveNow(); render(); break;
    case "exhaust": askNumber("Exhaustion", "Level 0 to 6", c.exhaustion, v => { c.exhaustion = clamp(int(v, 0), 0, 6); saveNow(); render(); }); break;
    case "hitDice": case "rest": openSheet("Rest", `<div class="grid2"><button class="btn" id="sr">Short rest</button><button class="btn" id="lr">Long rest</button></div>`, { mount: (el, close) => { $("#sr", el).onclick = () => { close(); setTimeout(shortRest, 240); }; $("#lr", el).onclick = () => { close(); setTimeout(longRest, 240); }; } }); break;
    case "shortRest": shortRest(); break;
    case "longRest": longRest(); break;
    case "death": { const i = int(b.dataset.i); c.death[k] = c.death[k] >= i ? i - 1 : i; saveNow(); render(); break; }
    case "deathRoll": {
      const r = doRoll("Death saving throw", "1d20", { d20: true });
      if (r) { if (r.nat20) { c.hp.cur = 1; c.death = { s: 0, f: 0 }; toast("Natural 20: back up with 1 HP!", 3500); } else if (r.nat1) c.death.f = Math.min(3, c.death.f + 2); else if (r.total >= 10) c.death.s = Math.min(3, c.death.s + 1); else c.death.f = Math.min(3, c.death.f + 1);
        if (c.death.s >= 3) toast("Three successes: stable.", 3000); if (c.death.f >= 3) toast("Three failures.", 3000); saveNow(); render(); }
      break;
    }
    case "rollAb": doRoll(ABILITIES.find(a => a[0] === k)[1] + " check", "1d20" + (abMod(c, k) >= 0 ? "+" : "") + abMod(c, k), { d20: true }); break;
    case "rollSave": doRoll(ABILITIES.find(a => a[0] === k)[1] + " save", "1d20" + (saveBonus(c, k) >= 0 ? "+" : "") + saveBonus(c, k), { d20: true }); break;
    case "rollSkill": { const b2 = skillBonus(c, k); doRoll(SKILLS.find(s => s[0] === k)[1], "1d20" + (b2 >= 0 ? "+" : "") + b2, { d20: true }); break; }
    case "cond": { const n = k; c.conditions = c.conditions.includes(n) ? c.conditions.filter(x => x !== n) : c.conditions.concat(n); saveNow(); render(); break; }
    case "condAdd": openSheet("Other condition", `<label class="f">Name</label><input id="cn" placeholder="Mana-burned, hasted...">`, { footer: `<button class="btn primary" data-ok>Add</button>`, mount: (el, close) => { $("[data-ok]", el).onclick = () => { const v = $("#cn", el).value.trim(); if (v && !c.conditions.includes(v)) c.conditions.push(v); saveNow(); close(); render(); }; } }); break;
    case "condInfo": openSheet("Conditions", SRD.conditions.map(x => `<h3 style="color:var(--accent);font-size:1rem;margin:14px 0 4px">${esc(x.n)}</h3><div class="prose small">${esc(x.d).replace(/\n/g, "<br>")}</div>`).join("")); break;
    case "trackAdd": editTracker(); break;
    case "trackEdit": editTracker(id); break;
    case "track": { const t = c.trackers.find(x => x.id === id); t.cur = clamp(t.cur + int(b.dataset.d), 0, t.max); saveNow(); render(); break; }
    case "usePin": usePin(k, id); break;
    case "atkAdd": editAttack(); break;
    case "atkEdit": editAttack(id); break;
    case "atk": rollAttack(id); break;
    case "atkDmg": rollAttack(id, true); break;
    case "spellAtk": doRoll("Spell attack", "1d20+" + spellAttack(c), { d20: true }); break;
    case "spellAdd": addSpellSheet(); break;
    case "spellView": viewSpell(id); break;
    case "cast": castSpell(id); break;
    case "prep": { const s = c.spells.list.find(x => x.id === id); if (s.level) { s.prepared = !s.prepared; saveNow(); render(); } break; }
    /* Any tap on a level's slots spends one (Undo for a moment); an empty level offers Refill. */
    case "slot": { const l = int(b.dataset.l); const m = slotMax(c)[l - 1]; const used = int(c.spells.used[l], 0); if (used >= m) break;
      c.spells.used[l] = used + 1; buzz(); saveNow(); render(); undoToast(`Level ${l} slot spent, ${m - used - 1} left.`, () => { c.spells.used[l] = Math.max(0, int(c.spells.used[l], 0) - 1); saveNow(); render(); }, 3000); break; }
    case "slotRefill": { const l = int(b.dataset.l); c.spells.used[l] = 0; buzz(); saveNow(); render(); toast(`Level ${l} slots refilled.`); break; }
    case "pact": { const ps = pactSlots(c); if (ps.used >= ps.max) break; c.spells.pactUsed = ps.used + 1; buzz(); saveNow(); render();
      undoToast(`Pact slot spent, ${ps.max - ps.used - 1} left.`, () => { c.spells.pactUsed = Math.max(0, int(c.spells.pactUsed, 0) - 1); saveNow(); render(); }, 3000); break; }
    case "pactRefill": c.spells.pactUsed = 0; buzz(); saveNow(); render(); toast("Pact slots refilled."); break;
    case "itemAdd": addItemSheet(); break;
    case "itemView": viewItem(id); break;
    case "equip": { const i = c.items.find(x => x.id === id); i.equipped = !i.equipped; if (i.equipped && i.kind === "armor") c.items.forEach(x => { if (x !== i && x.kind === "armor") x.equipped = false; }); saveNow(); render(); break; }
    case "qty": { const i = c.items.find(x => x.id === id); const n = i.qty + int(b.dataset.d); if (n < 1) { removeItemUndo(id); break; } i.qty = n; saveNow(); render(); break; }
    case "codexMode": codexMode = k; codexQuery = ""; render(); break;
    case "rulesKind": rulesKind = k; codexQuery = ""; render(); break;
    case "codexGroup": codexPick(k); window.scrollTo(0, 0); render(); break;
    case "codexSync": codexSync(b); break;
    case "waView": viewArticle(id); break;
    case "histView": viewHistory(id); break;
    case "rulesView": viewRules(k, b.dataset.n); break;
    case "waSettings": waSettings(); break;
    case "switchChar": State.activeId = id; saveNow(); applyTheme(); go("sheet"); break;
    case "charMenu": charMenu(id); break;
    case "themeStudio": themeStudio(); break;
    case "layout": layoutSheet(); break;
    case "layoutDone": layoutEdit = false; render(); toast("Layout saved."); break;
    case "layoutReset": { const L = sheetLayout(); L.order = SECTIONS.map(x => x[0]); L.hidden = {}; L.size = Object.assign({}, DEFAULT_SIZE); saveLayout(L); render(); break; }
    case "tileSize": { const L = sheetLayout(); L.size[k] = b.dataset.z; saveLayout(L); render(); break; }
    case "tileHide": { const L = sheetLayout(); L.hidden[k] = !L.hidden[k]; saveLayout(L); render(); break; }
    case "unfold": unfolded.add(k); render(); break;
    case "backup": backup(); break;
    case "backupLater": State.settings.backupNudgeAt = Date.now(); saveSettings(); render(); break;
    case "restore": restoreBackup(); break;
    case "guide": guide(); break;
    case "history": openSheet("What's new", changesHtml(CHANGES)); break;
  }
});
/* Typing in sheet fields saves as you go. */
document.addEventListener("input", e => {
  const t = e.target; if (t.closest(".sheet")) return;
  if (t.dataset.k && State.char) {
    let v = t.value; if (t.dataset.num !== undefined) v = Math.max(0, int(v, 0));
    setPath(State.char, t.dataset.k, v); saveSoon();
  }
  if (t.dataset.set) { State.settings[t.dataset.set] = t.type === "checkbox" ? t.checked : t.value; saveSettings(); }
});
document.addEventListener("change", e => { if (e.target.dataset.k && !e.target.closest(".sheet") && e.target.dataset.num !== undefined) render(); });

function usePin(type, id) {
  const c = State.char;
  if (type === "attack") rollAttack(id);
  else if (type === "spell") castSpell(id);
  else if (type === "item") viewItem(id);
  else if (type === "tracker") { const t = c.trackers.find(x => x.id === id); if (t) { if (t.cur > 0) { t.cur--; toast(`${t.name}: ${t.cur}/${t.max} left`); } else toast(t.name + " is used up."); saveNow(); render(); } }
}
async function codexSync(b) {
  b.disabled = true; const label = b.innerHTML; b.textContent = "Syncing...";
  try { const list = await Codex.sync(n => { b.textContent = n + "..."; }); toast(`${list.length} articles synced.`); }
  catch (e) { toast(e.message, 4000); }
  b.disabled = false; b.innerHTML = label; render();
}
function newCharFlow() {
  openSheet("New character", `<button class="btn block" data-scan style="margin-bottom:12px">Fill in from a photo of a paper sheet</button><label class="f">Name</label><input id="nn"><div class="grid2"><div><label class="f">Class</label><select id="nc">${classOptions("Fighter")}</select></div><div><label class="f">Level</label><input id="nl" inputmode="numeric" value="1"></div></div>`, {
    footer: `<button class="btn primary" data-ok>Create</button>`,
    mount: (el, close) => { $("[data-scan]", el).onclick = () => { close(); setTimeout(scanSheetFlow, 240); }; $("[data-ok]", el).onclick = () => {
      const c = newCharacter($("#nn", el).value.trim() || "New adventurer"); c.classes = [classEntry($("#nc", el).value, clamp(int($("#nl", el).value, 1), 1, 20))];
      applyClassSaves(c); c.hp.max = c.hp.cur = startingHp(c);
      State.chars.push(c); State.activeId = c.id; saveNow(); close(); applyTheme(); go("sheet");
    }; },
  });
}
function charMenu(id) {
  const c = State.chars.find(x => x.id === id); if (!c) return;
  openSheet(c.name, `<div class="list"><button class="li" data-a="play"><span class="t"><b>Play this character</b></span></button><button class="li" data-a="scan"><span class="t"><b>Update from a photo</b><span class="mute">Read a paper sheet into this character</span></span></button><button class="li" data-a="dup"><span class="t"><b>Duplicate</b><span class="mute">For a new level-up path or a twin</span></span></button><button class="li" data-a="del"><span class="t"><b style="color:var(--danger)">Delete</b></span></button></div>`, {
    mount: (el, close) => el.addEventListener("click", async e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "play") { State.activeId = id; saveNow(); close(); applyTheme(); go("sheet"); }
      if (b.dataset.a === "scan") { State.activeId = id; saveNow(); close(); applyTheme(); setTimeout(scanSheetFlow, 240); }
      if (b.dataset.a === "dup") { const d = deepCopy(c); d.id = uid(); d.name = c.name + " (copy)"; d.created = Date.now(); State.chars.push(d); saveNow(); close(); render(); }
      if (b.dataset.a === "del" && await confirmBox("Delete " + c.name + "?", "This can't be undone unless you have a backup.", "Delete", true)) {
        State.chars = State.chars.filter(x => x.id !== id); if (State.activeId === id) State.activeId = State.chars[0] ? State.chars[0].id : ""; saveNow(); close(); applyTheme(); render();
      }
    }),
  });
}

/* iPhone: register the offline copy. */
if ("serviceWorker" in navigator && !IS_ANDROID && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
boot().then(setRelayHost);
