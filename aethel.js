/* Aethel Codex: groups, nations, filters, the timeline and item tables. Data comes from Codex (core.js). */
"use strict";

/* World Anvil templates sorted into groups a player thinks in. Anything not listed lands in "Other". */
const CODEX_GROUPS = [
  ["places", "Places", "compass", ["Location", "Settlement", "Landmark", "Building", "Geography", "Region", "Country", "Planet"]],
  ["people", "People", "crown", ["Person", "Character", "Species", "Ethnicity", "Profession", "Rank", "Title", "Family", "Deity"]],
  ["factions", "Factions", "shield", ["Organization", "Religion", "MilitaryFormation", "Formation", "Military"]],
  ["items", "Items", "crystal", ["Item", "Material", "Vehicle", "Technology"]],
  ["magic", "Magic and lore", "rune", ["Spell", "NaturalLaw", "Condition", "Ritual", "Myth", "Tradition", "Language"]],
  ["history", "History", "scroll", ["MilitaryConflict", "Conflict", "Report", "Document", "Plot", "Prose", "Timeline", "Chronicle", "Session"]],
  ["other", "Other articles", "eye", []],
];
const ITEM_CLASSES = ["Item", "Material", "Vehicle"];
/* Hand corrections, filled in from the Codex export (More > World Anvil > Export Codex list).
   Key: the article title in lower case. group moves it; nation adds nations (titles of nation articles); notNation: true stops it counting as a nation. */
const CODEX_OVERRIDES = {
};
const override = a => CODEX_OVERRIDES[String(a.title || "").toLowerCase()] || null;
function groupOf(cls, a) { const o = a && override(a); if (o && o.group) return o.group; const g = CODEX_GROUPS.find(g => g[3].includes(cls)); return g ? g[0] : "other"; }
function clsName(cls) { return String(cls || "Article").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^(.)(.*)$/, (m, a, b) => a + b.toLowerCase()); }
const groupLabel = k => (CODEX_GROUPS.find(g => g[0] === k) || CODEX_GROUPS[6])[1];
const groupSigil = k => (CODEX_GROUPS.find(g => g[0] === k) || CODEX_GROUPS[6])[2];

/* Terrain words in a place's name or type. */
const TERRAIN = [
  ["Mountains", /\b(range|mountains?|mount|peaks?|ridge|heights|crags?|summit|highlands?)\b/i],
  ["Forest", /\b(forest|woods?|grove|weald|wildwood|jungle|thicket)\b/i],
  ["Water", /\b(lake|sea|river|bay|coast|strait|ocean|currents|gulf|shore|isles?|island)\b/i],
  ["Marsh", /\b(marsh|mire|swamp|fen|bog|reaches)\b/i],
  ["Plains and desert", /\b(expanse|desert|plains?|steppe|wastes?|dunes|savann?ah?|badlands)\b/i],
  ["Pass or road", /\b(pass|road|route|rail|crossing|gate)\b/i],
  ["Fortress", /\b(keep|citadel|fort|fortress|castle|bastion|stronghold|watch)\b/i],
  ["City or town", /\b(city|cities|town|village|port|harbou?r|capital|hamlet)\b/i],
  ["Ruins", /\b(ruins?|ruined|fallen)\b/i],
  ["Region", /\b(overview|region|province|territory|frontier|lands|border)\b/i],
];
const NATION_WORD = /\b(empire|dominion|republic|kingdom|principality|cities|league|compact|holdings|federation|confedera\w*|realm|state|union|duchy|clans?|tribes?|nation|commonwealth|theocracy|protectorate|reaches|crown|enclave)\b/i;
const NATION_TYPE = /geopolitical|country|nation|empire|kingdom|state|government/i;
/* Groups inside a nation (its army, its church, a guild) are factions, not nations of their own. */
const NOT_NATION = /\b(legions?|army|armies|guards?|order|guild|church|council|circle|company|fleet|navy|knights?|brotherhood|sisterhood|cult|house|bank|society|academy|college|temple|harmon\w*|coinmakers|voices|treaty|rebellion|invasion)\b/i;
const COMMON_WORDS = new Set(["the", "of", "and", "empire", "dominion", "republic", "kingdom", "principality", "free", "cities", "city", "league", "compact", "holdings", "federation",
  "realm", "state", "union", "duchy", "clan", "clans", "nation", "high", "great", "old", "new", "north", "south", "east", "west", "northern", "southern", "eastern", "western", "central", "guild", "order", "enclave"]);

/* Index built once per sync: groups, nations and each article's filter values. */
let codexIndex = null;
function buildCodexIndex() {
  const list = Codex.list; const byId = new Map(list.map(a => [a.id, a]));
  const isPlace = a => a && groupOf(a.cls, a) === "places";
  let nations = list.filter(a => groupOf(a.cls, a) === "factions" && !NOT_NATION.test(a.title) && !(override(a) || {}).notNation &&
    (NATION_WORD.test(a.title) || ((a.f && a.f.val) || []).some(v => /type/i.test(v[0]) && NATION_TYPE.test(v[1]))));
  // "Legions of the Ashkir Dominion" holds the name of a nation: it belongs to that nation, it isn't one.
  nations = nations.filter(n => !nations.some(m => m !== n && n.title.toLowerCase().includes(m.title.toLowerCase())));
  const nationIds = new Set(nations.map(n => n.id));
  const byTitle = new Map(nations.map(n => [n.title.toLowerCase(), n]));
  // Words that name a nation inside other titles: "Ashkir", "Drenn", and initials like "FCD".
  const nationKeys = nations.map(n => {
    const words = n.title.split(/[^A-Za-z'\u00c0-\u024f]+/).filter(w => w.length > 3 && !COMMON_WORDS.has(w.toLowerCase()));
    const caps = n.title.split(/\s+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join("");
    const keys = words.map(w => new RegExp("\\b" + w.replace(/[^A-Za-z\u00c0-\u024f]/g, ".") + "\\w*", "i"));
    if (caps.length >= 3) keys.push(new RegExp("\\b" + caps + "\\b"));
    return [n, keys];
  });
  const rels = a => (a.f && a.f.rel) || [];
  const parents = a => rels(a).filter(r => r[1] !== a.id && isPlace(byId.get(r[1]))).map(r => r[1]);
  const ancestors = (a, seen = new Set()) => {
    for (const p of parents(a)) if (!seen.has(p)) { seen.add(p); ancestors(byId.get(p), seen); }
    return seen;
  };
  const facet = new Map();
  for (const a of list) {
    const g = groupOf(a.cls, a); const f = { group: g, kind: clsName(a.cls), nation: new Set(), region: new Set(), terrain: new Set(), type: new Set(), cat: a.cat || "", year: null };
    const up = g === "places" ? ancestors(a) : new Set();
    const linked = [a.id, ...up].map(id => byId.get(id)).filter(Boolean);
    for (const x of linked) {
      for (const r of rels(x)) if (nationIds.has(r[1]) && r[1] !== a.id) f.nation.add(byId.get(r[1]).title);
      for (const [n, keys] of nationKeys) if (n.id !== a.id && keys.some(k => k.test(x.title))) f.nation.add(n.title);
    }
    if (g !== "places") for (const r of rels(a)) if (nationIds.has(r[1]) && r[1] !== a.id) f.nation.add(byId.get(r[1]).title);
    const o = override(a); if (o && o.nation) for (const t of [].concat(o.nation)) { const n = byTitle.get(String(t).toLowerCase()); if (n && n.id !== a.id) f.nation.add(n.title); }
    for (const id of up) f.region.add(byId.get(id).title);
    const vals = (a.f && a.f.val) || [];
    const typeVals = vals.filter(v => /type|kind|classification/i.test(v[0])).map(v => v[1]);
    typeVals.forEach(v => f.type.add(v.replace(/^./, c => c.toUpperCase())));
    if (g === "places") for (const [name, re] of TERRAIN) if (re.test(a.title) || typeVals.some(v => re.test(v))) f.terrain.add(name);
    // A date for the timeline: the first year-like number in a date field ("Founded 312 AF", "Year 1023").
    for (const [k, v] of vals) if (/date|year|start|began|begin|found|when|period|signed|occur/i.test(k)) { const m = /(-?\d{1,5})/.exec(v); if (m) { f.year = +m[1]; f.when = v; break; } }
    facet.set(a.id, f);
  }
  codexIndex = { at: Codex.syncedAt + ":" + list.length, facet, nations };
  return codexIndex;
}
function cIndex() { const k = Codex.syncedAt + ":" + Codex.list.length; return codexIndex && codexIndex.at === k ? codexIndex : buildCodexIndex(); }

/* Nations in their map colors (from the nation themes), or a steady color of their own. Theme studio can turn this off. */
function nationColor(title) {
  if (!title || State.settings.nationColors === false) return "";
  const t = norm(title);
  const skip = new Set(["empire", "dominion", "republic", "league", "cities", "principality", "compact", "free", "high", "mage", "the"]);
  for (const k of NATION_THEMES) {
    const p = PRESETS[k]; const words = norm(p.name).split(" ").filter(w => w.length > 3 && !skip.has(w));
    if (words.some(w => t.split(" ").includes(w))) return brighten(p.accent, .42);
  }
  let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return hslToHex(h / 360, .5, .6);
}
const firstNation = f => [...f.nation].sort()[0] || "";

/* Filter dimensions shown for a group, in order. */
const DIMS = { places: [["nation", "Nation"], ["region", "Inside"], ["terrain", "Terrain"], ["kind", "Kind"], ["type", "Type"]],
  people: [["nation", "Nation"], ["kind", "Kind"], ["type", "Type"]], factions: [["kind", "Kind"], ["type", "Type"], ["nation", "Nation"]],
  items: [["kind", "Kind"], ["type", "Type"], ["nation", "Nation"]], magic: [["kind", "Kind"], ["type", "Type"]], history: [["kind", "Kind"], ["type", "Type"], ["nation", "Nation"]], other: [["kind", "Kind"], ["type", "Type"], ["nation", "Nation"]] };
const dimVals = (f, d) => d === "kind" ? [f.kind] : d === "cat" ? (f.cat ? [f.cat] : []) : [...f[d]];

let codexGroup = "", codexSel = {}, codexPrev = "";
function codexPick(group) { if (String(group).startsWith("nation:")) codexPrev = codexGroup.startsWith("nation:") ? codexPrev : codexGroup; codexGroup = group; codexSel = {}; codexQuery = ""; }
function selected(d) { return codexSel[d] || (codexSel[d] = new Set()); }
function passes(f, skipDim) {
  for (const [d, set] of Object.entries(codexSel)) {
    if (d === skipDim || !set.size) continue;
    if (!dimVals(f, d).some(v => set.has(v))) return false;
  }
  return true;
}

/* ---------- Tiles ---------- */
function ctile(a, idx, opts = {}) {
  const f = idx.facet.get(a.id);
  const nc = opts.nation ? nationColor(a.title) : nationColor(firstNation(f));
  const sub = opts.sub != null ? opts.sub : [f.kind !== "Article" ? f.kind : "", ...[...f.terrain].slice(0, 1)].filter(Boolean).join(" \u00b7 ");
  const act = opts.nation ? `data-act="codexGroup" data-k="nation:${esc(a.id)}"` : `data-act="waView" data-id="${esc(a.id)}"`;
  const pic = a.img ? `<span class="ctpic waimgph" data-img="${esc(a.img)}" data-keep>${sigilSvg(opts.sigil || groupSigil(f.group))}</span>` : `<span class="ctpic">${sigilSvg(opts.sigil || groupSigil(f.group))}</span>`;
  return `<button class="ctile${opts.nation ? " nation" : ""}" ${act} ${nc ? `style="--nc:${nc}"` : ""}>${pic}<span class="ctt"><b>${esc(a.title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}${opts.count != null ? `<span>${opts.count} entries</span>` : ""}</span></button>`;
}
const tilesHtml = (list, idx, opts) => `<div class="ctiles">${list.map(a => ctile(a, idx, opts)).join("")}</div>`;
const secHtml = (title, n, inner, color) => `<div class="csec"${color ? ` style="--nc:${color}"` : ""}><h3 class="sech">${esc(title)}<span>${n}</span></h3>${inner}</div>`;
function nationCounts(idx) { const m = new Map(); for (const a of Codex.list) for (const t of idx.facet.get(a.id).nation) m.set(t, (m.get(t) || 0) + 1); return m; }

function renderCodexAethel(head) {
  const n = Codex.list.length;
  const top = `<div class="row" style="margin-bottom:8px"><div class="grow small mute">${n ? `${n} articles${Codex.syncedAt ? ", synced " + ago(Codex.syncedAt) : ""}` : "Nothing synced yet."}</div>
    <button class="btn sm" data-act="codexSync" ${WA.ready() ? "" : "disabled"}>${svg("sync").replace("<svg", '<svg width="16" height="16" style="stroke:currentColor;fill:none;stroke-width:2"')} Sync</button></div>`;
  const stale = n && Codex.list.some(a => !a.f && !a.hidden) ? `<p class="small mute" style="margin:0 0 8px">Tap Sync once more so places can be sorted by nation and region.</p>` : "";
  const foot = `<p class="small mute">Content from World Anvil. Manaslate isn't made by World Anvil.</p>`;
  if (!codexGroup) {
    const idx = cIndex(); const counts = {};
    for (const a of Codex.list) { const g = idx.facet.get(a.id).group; counts[g] = (counts[g] || 0) + 1; }
    const tiles = CODEX_GROUPS.filter(g => counts[g[0]]).map(([k, l, sig]) => `<button class="gtile" data-act="codexGroup" data-k="${k}">${sigilSvg(sig)}<b>${l}</b><span>${counts[k]}</span></button>`).join("");
    const nc = nationCounts(idx);
    const nations = idx.nations.slice().sort((x, y) => x.title.localeCompare(y.title));
    return head + top + stale + `<div class="searchbox"><input id="cq" type="search" placeholder="Search all of Aethel" value="${esc(codexQuery)}" autocomplete="off"></div>
      <div id="cgrid">${nations.length ? secHtml("Nations", nations.length, `<div class="ctiles">${nations.map(a => ctile(a, idx, { nation: true, sub: "", sigil: "crown", count: nc.get(a.title) || 0 })).join("")}</div>`) : ""}
      <h3 class="sech">Browse</h3><div class="gtiles">${tiles}</div></div><div id="cres"></div>${foot}`;
  }
  if (codexGroup.startsWith("nation:")) {
    const idx = cIndex(); const nat = Codex.list.find(a => a.id === codexGroup.slice(7));
    if (!nat) { codexGroup = ""; return renderCodexAethel(head); }
    const nc = nationColor(nat.title);
    return head + top + `<div class="row" style="margin-bottom:8px"><button class="btn sm ghost" data-act="codexGroup" data-k="${esc(codexPrev)}">\u2190 ${codexPrev ? esc(groupLabel(codexPrev)) : "All groups"}</button><h2 class="grow" style="margin:0;color:${nc || "var(--accent)"};font-size:1.1rem">${esc(nat.title)}</h2></div>
      <button class="btn block nathead" ${nc ? `style="--nc:${nc}"` : ""} data-act="waView" data-id="${esc(nat.id)}">Read about ${esc(nat.title)}</button>
      <div class="searchbox"><input id="cq" type="search" placeholder="Search ${esc(nat.title)}" value="${esc(codexQuery)}" autocomplete="off"></div><div id="cres"></div>${foot}`;
  }
  const g = CODEX_GROUPS.find(x => x[0] === codexGroup) || CODEX_GROUPS[6];
  return head + top + stale + `<div class="row" style="margin-bottom:8px"><button class="btn sm ghost" data-act="codexGroup" data-k="">\u2190 All groups</button><h2 class="grow" style="margin:0;color:var(--accent);font-size:1.1rem">${g[1]}</h2></div>
    <div class="searchbox"><input id="cq" type="search" placeholder="Search ${g[1].toLowerCase()}" value="${esc(codexQuery)}" autocomplete="off"></div>
    <div id="cfac"></div><div id="cres"></div>${foot}`;
}

/* The History group: a timeline (World Anvil timeline entries plus dated articles), then documents, then the rest. */
function timelineHtml(inGroup, idx) {
  const ev = [];
  for (const h of Codex.history || []) if (h.year != null) ev.push({ y: h.year, when: h.when || (h.era ? `${h.year} ${h.era}` : String(h.year)), title: h.title, text: h.text, act: h.art && Codex.list.some(a => a.id === h.art) ? `data-act="waView" data-id="${esc(h.art)}"` : `data-act="histView" data-id="${esc(h.id)}"` });
  for (const a of inGroup) { const f = idx.facet.get(a.id); if (f.year != null) ev.push({ y: f.year, when: f.when, title: a.title, text: f.kind, act: `data-act="waView" data-id="${esc(a.id)}"` }); }
  if (!ev.length) return "";
  ev.sort((a, b) => a.y - b.y || a.title.localeCompare(b.title));
  return secHtml("Timeline", ev.length, `<div class="tline">${ev.map(e => `<button class="tev" ${e.act}><span class="tw">${esc(e.when)}</span><b>${esc(e.title)}</b>${e.text ? `<span class="tx">${esc(e.text.slice(0, 140))}</span>` : ""}</button>`).join("")}</div>`);
}
function viewHistory(id) {
  const h = (Codex.history || []).find(x => x.id === id); if (!h) return;
  openSheet(h.title, `<div class="chips">${[h.when || (h.year != null ? String(h.year) : ""), h.era, h.sig].filter(Boolean).map(x => `<span class="badge acc" style="margin:0 6px 6px 0">${esc(x)}</span>`).join("")}</div>
    <div class="prose">${esc(h.text || "No details shared yet.").replace(/\n/g, "<br>")}</div>`);
}

function mountCodexAethel() {
  const q = $("#cq"); if (!q) return;
  const idx = cIndex();
  const drawFacets = inGroup => {
    const box = $("#cfac"); if (!box) return;
    const dims = DIMS[codexGroup] || DIMS.other;
    box.innerHTML = dims.map(([d, label]) => {
      const counts = new Map();
      for (const a of inGroup) { const f = idx.facet.get(a.id); if (!passes(f, d)) continue; for (const v of dimVals(f, d)) counts.set(v, (counts.get(v) || 0) + 1); }
      for (const v of selected(d)) if (!counts.has(v)) counts.set(v, 0);
      // A filter is worth showing when it splits the list: two or more values, or one value that not everything has.
      if (!selected(d).size && (!counts.size || (counts.size === 1 && [...counts.values()][0] >= inGroup.filter(a => passes(idx.facet.get(a.id), d)).length))) return "";
      const vals = [...counts.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
      const many = vals.length > 10 && !box.dataset["open" + d];
      return `<div class="facet"><div class="fl">${label}${selected(d).size ? ` <button class="linkbtn" data-clr="${d}">clear</button>` : ""}</div><div class="chips">${(many ? vals.slice(0, 8) : vals).map(([v, c]) => {
        const nc = d === "nation" ? nationColor(v) : "";
        return `<button class="chip ${selected(d).has(v) ? "on" : ""}${nc ? " nchip" : ""}" ${nc ? `style="--nc:${nc}"` : ""} data-fd="${d}" data-fv="${esc(v)}">${esc(v)} <span class="cnt">${c}</span></button>`; }).join("")}${many ? `<button class="chip" data-more="${d}">+ ${vals.length - 8} more</button>` : ""}</div></div>`;
    }).join("");
  };
  const byTitle = (x, y) => x.title.localeCompare(y.title);
  const draw = () => {
    codexQuery = q.value;
    const res = $("#cres"); const term = q.value.trim();
    if (!Codex.list.length) { res.innerHTML = `<div class="empty">Sync to pull the Codex from World Anvil.</div>`; return; }
    if (!codexGroup) {
      $("#cgrid").classList.toggle("hide", !!term);
      if (!term) { res.innerHTML = ""; Images.fill($("#cgrid")); return; }
      const list = search(Codex.list, term, a => a.title + " " + a.tags, 80);
      res.innerHTML = list.length ? tilesHtml(list, idx, {}) : `<div class="empty">No match. Try fewer letters.</div>`;
      Images.fill(res); return;
    }
    if (codexGroup.startsWith("nation:")) {
      const nat = Codex.list.find(a => a.id === codexGroup.slice(7)); if (!nat) return;
      let list = Codex.list.filter(a => a.id !== nat.id && idx.facet.get(a.id).nation.has(nat.title));
      if (term) { list = search(list, term, a => a.title + " " + a.tags, 150); res.innerHTML = list.length ? tilesHtml(list, idx, {}) : `<div class="empty">Nothing here matches.</div>`; Images.fill(res); return; }
      const nc = nationColor(nat.title);
      res.innerHTML = list.length ? CODEX_GROUPS.map(([k, l]) => { const part = list.filter(a => idx.facet.get(a.id).group === k).sort(byTitle); return part.length ? secHtml(l, part.length, tilesHtml(part, idx, {}), nc) : ""; }).join("")
        : `<div class="empty">Nothing tied to ${esc(nat.title)} is revealed yet.</div>`;
      Images.fill(res); return;
    }
    const inGroup = Codex.list.filter(a => idx.facet.get(a.id).group === codexGroup);
    drawFacets(inGroup);
    let list = inGroup.filter(a => passes(idx.facet.get(a.id)));
    if (term) list = search(list, term, a => a.title + " " + a.tags, 150);
    else list = list.slice().sort(byTitle);
    if (!list.length) { res.innerHTML = `<div class="empty">Nothing matches. Clear a filter or try fewer letters.</div>`; return; }
    if (term) { res.innerHTML = tilesHtml(list, idx, {}); Images.fill(res); return; }
    let out = "";
    if (codexGroup === "factions") {
      const nIds = new Set(idx.nations.map(n => n.id)); const nats = list.filter(a => nIds.has(a.id)); const nc = nationCounts(idx);
      if (nats.length) out += secHtml("Nations", nats.length, `<div class="ctiles">${nats.map(a => ctile(a, idx, { nation: true, sub: "", sigil: "crown", count: nc.get(a.title) || 0 })).join("")}</div>`);
      list = list.filter(a => !nIds.has(a.id));
    }
    if (codexGroup === "history") {
      out += timelineHtml(list, idx);
      const docs = list.filter(a => /document|report|manuscript|prose|letter|treaty/i.test(idx.facet.get(a.id).kind + " " + a.title));
      if (docs.length) out += secHtml("Important documents", docs.length, tilesHtml(docs, idx, { sigil: "scroll" }));
      list = list.filter(a => !docs.includes(a));
    }
    // Sections: places by nation, the rest by kind (when there's more than one).
    const sectionOf = a => { const f = idx.facet.get(a.id); if (codexGroup === "places") return firstNation(f) || "Elsewhere"; return codexGroup === "history" ? f.kind.replace(/^Military conflict$/, "Wars and conflicts") : f.kind; };
    const sections = new Map();
    for (const a of list) { const s = sectionOf(a); if (!sections.has(s)) sections.set(s, []); sections.get(s).push(a); }
    const keys = [...sections.keys()].sort((x, y) => (x === "Elsewhere") - (y === "Elsewhere") || x.localeCompare(y));
    out += keys.length === 1 && !out ? tilesHtml(list, idx, {}) : keys.map(k => secHtml(k, sections.get(k).length, tilesHtml(sections.get(k), idx, {}), codexGroup === "places" ? nationColor(k === "Elsewhere" ? "" : k) : "")).join("");
    res.innerHTML = out; Images.fill(res);
  };
  q.addEventListener("input", draw);
  const fac = $("#cfac");
  if (fac) fac.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.fd) { const s = selected(b.dataset.fd); s.has(b.dataset.fv) ? s.delete(b.dataset.fv) : s.add(b.dataset.fv); }
    if (b.dataset.clr) selected(b.dataset.clr).clear();
    if (b.dataset.more) fac.dataset["open" + b.dataset.more] = "1";
    draw();
  });
  draw();
}

/* ---------- Items: one article can hold a whole price list ---------- */
/* Add to inventory > Aethel lists only things a character can carry. */
function waItems() { return Codex.list.filter(a => ITEM_CLASSES.includes(a.cls) || (override(a) || {}).group === "items"); }
const titleCase = s => String(s).toLowerCase().replace(/(^|[\s\-(\/])([a-z])/g, (m, p, c) => p + c.toUpperCase()).replace(/\b(Of|And|The|A|An|In|On)\b/g, w => w.toLowerCase()).replace(/^./, c => c.toUpperCase());
/* Tables in an item article ("ARMOR", "MELEE WEAPONS"...) become separate items, one per row, each with its own stats. */
function tableItems(art) {
  if (!art || !/\[table/i.test(art.content || "")) return [];
  const div = document.createElement("div"); div.innerHTML = bbToHtml(art.content);
  const rows = []; let section = "";
  const walk = el => {
    for (const n of el.children) {
      if (/^H[1-6]$/.test(n.tagName)) { section = n.textContent.trim(); continue; }
      if (n.tagName === "STRONG" && n.textContent.trim().length < 50 && !n.closest("table")) { section = n.textContent.trim(); continue; }
      if (n.tagName === "TABLE") { parseItemTable(n, section, rows); continue; }
      walk(n);
    }
  };
  walk(div);
  return rows;
}
function parseItemTable(t, section, out) {
  const trs = [...t.querySelectorAll("tr")]; if (trs.length < 2) return;
  const cells = tr => [...tr.children].map(c => c.textContent.replace(/\s+/g, " ").trim());
  const head = cells(trs[0]).map(h => h.toLowerCase());
  const col = re => head.findIndex((h, i) => i > 0 && re.test(h));
  const C = { ac: col(/^ac$|armou?r class/), type: col(/^type$|damage type/), dmg: col(/damage(?! type)/), props: col(/propert/), cost: col(/cost|price|value/),
    weight: col(/weight/), notes: col(/notes?|description|effect|details/), stealth: col(/stealth/), str: col(/^str|strength/) };
  const cat = titleCase(section || "Items") || "Items";
  for (const tr of trs.slice(1)) {
    const c = cells(tr); const name = c[0]; if (!name || c.every(x => !x) || /^[-\u2013\u2014]+$/.test(name)) continue;
    const get = k => (C[k] >= 0 ? (c[C[k]] || "").replace(/^[-\u2013\u2014]$/, "") : "");
    const r = { name, cat, cost: get("cost"), weight: num((get("weight").match(/[\d.]+/) || [])[0], 0), notes: get("notes"), kind: "gear" };
    const ac = get("ac"), dmg = get("dmg");
    if (ac) {
      if (/shield/i.test(name) || /^\+\s*\d/.test(ac)) { r.kind = "shield"; r.ac = int((ac.match(/\d+/) || [])[0], 2); }
      else { r.kind = "armor"; r.ac = int((ac.match(/\d+/) || [])[0], 10); r.dx = /dex/i.test(ac) ? (/max\s*\.?\s*2/i.test(ac) ? "max2" : "full") : "none"; r.stealthDis = /dis/i.test(get("stealth")); r.acText = ac; }
    } else if (/\d*d\d+/i.test(dmg)) {
      r.kind = "weapon"; r.dmg = (dmg.match(/\d*d\d+(?:\s*[+-]\s*\d+)?/i) || [""])[0].replace(/\s+/g, "");
      const ty = get("type") || dmg; r.dmgType = (DAMAGE_TYPES.find(d => new RegExp("\\b" + d, "i").test(ty)) || "");
      r.props = get("props").split(/,\s*/).filter(Boolean);
      const rg = /(\d+)\s*\/\s*(\d+)/.exec(get("props") + " " + r.notes); if (rg) r.range = rg[1] + "/" + rg[2];
    }
    out.push(r);
  }
}
function rowLine(r) {
  if (r.whole) return r.from || "Whole article";
  return [r.kind === "armor" ? `AC ${r.acText || r.ac}` : r.kind === "shield" ? `+${r.ac} AC` : "", r.kind === "weapon" ? `${r.dmg} ${(r.dmgType || "").toLowerCase()}`.trim() : "",
    r.props && r.props.length ? r.props.join(", ") : "", r.cost, r.weight ? r.weight + " lb" : ""].filter(Boolean).join(" \u00b7 ");
}
/* Every addable Aethel item: table rows from list articles, and single item articles as they are. */
async function waItemRows() {
  const out = [];
  for (const a of waItems()) {
    const art = await Codex.cached(a.id);
    const rows = tableItems(art);
    if (rows.length) rows.forEach(r => out.push(Object.assign(r, { waId: a.id, url: a.url, from: a.title })));
    else out.push({ name: a.title, cat: a.cat || clsName(a.cls) + "s", whole: true, waId: a.id, url: a.url, kind: "aethel" });
  }
  return out;
}
async function addItemFromRow(c, r) {
  if (r.whole) return addItemFromWa(c, r.waId);
  const it = { id: uid(), name: r.name, kind: r.kind, qty: 1, weight: r.weight || 0, cost: r.cost || "", desc: [r.notes, r.props && r.props.length ? "Properties: " + r.props.join(", ") : ""].filter(Boolean).join("\n"),
    src: "wa", waId: r.waId, url: r.url || "", cat: r.cat, equipped: false, attuned: false, charges: { cur: 0, max: 0 } };
  if (r.kind === "armor") Object.assign(it, { ac: r.ac, dx: r.dx, stealthDis: !!r.stealthDis });
  if (r.kind === "shield") it.ac = r.ac;
  if (r.kind === "weapon") Object.assign(it, { dmg: r.dmg, dmgType: r.dmgType, props: r.props || [], range: r.range || "" });
  c.items.push(it);
  if (r.kind === "weapon") c.attacks.push(attackFromWeapon({ n: r.name, dd: r.dmg, dt: r.dmgType, p: r.props || [], rg: r.range || "", rn: r.range ? "Ranged" : "Melee" }, it.id));
  saveNow();
  return r.name;
}

/* ---------- Codex export, for checking where every article landed ---------- */
function codexExport() {
  const idx = cIndex();
  return JSON.stringify({ app: "Manaslate", version: APP_VERSION, exported: new Date().toISOString(), world: Codex.worldTitle || Codex.worldId, articles: Codex.list.map(a => {
    const f = idx.facet.get(a.id);
    return { title: a.title, template: a.cls, category: a.cat, tags: a.tags, group: f.group, nation: [...f.nation], inside: [...f.region], terrain: [...f.terrain], type: [...f.type], year: f.year,
      isNation: idx.nations.some(n => n.id === a.id), links: ((a.f && a.f.rel) || []).map(r => r[0] + ": " + r[2]), id: a.id };
  }), timeline: (Codex.history || []).map(h => ({ title: h.title, year: h.year, when: h.when })) }, null, 1);
}
