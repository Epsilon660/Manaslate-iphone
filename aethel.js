/* Aethel Codex: groups, filters and the browse screen. Data comes from Codex (core.js). */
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
function groupOf(cls) { const g = CODEX_GROUPS.find(g => g[3].includes(cls)); return g ? g[0] : "other"; }
function clsName(cls) { return String(cls || "Article").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^(.)(.*)$/, (m, a, b) => a + b.toLowerCase()); }

/* Terrain words in a place's name or type. */
const TERRAIN = [
  ["Mountains", /\b(range|mountains?|mount|peaks?|ridge|heights|crags?|summit|highlands?)\b/i],
  ["Forest", /\b(forest|woods?|grove|weald|wildwood|jungle|thicket)\b/i],
  ["Water", /\b(lake|sea|river|bay|coast|strait|ocean|currents|gulf|shore|isles?|island)\b/i],
  ["Marsh", /\b(marsh|mire|swamp|fen|bog|reaches)\b/i],
  ["Plains and desert", /\b(expanse|desert|plains?|steppe|wastes?|dunes|savann?ah?|badlands)\b/i],
  ["Pass or road", /\b(pass|road|route|rail|crossing|gate)\b/i],
  ["Fortress", /\b(keep|citadel|fort|fortress|castle|bastion|stronghold|watch)\b/i],
  ["City or town", /\b(city|town|village|port|harbou?r|capital|hamlet)\b/i],
  ["Ruins", /\b(ruins?|ruined|fallen)\b/i],
  ["Region", /\b(overview|region|province|territory|frontier|lands|border)\b/i],
];
const NATION_WORD = /\b(empire|dominion|republic|kingdom|principality|cities|league|compact|holdings|federation|confedera\w*|realm|state|union|duchy|clans?|tribes?|nation|commonwealth|theocracy|protectorate|reaches|crown)\b/i;
const NATION_TYPE = /geopolitical|country|nation|empire|kingdom|state|government/i;
const COMMON_WORDS = new Set(["the", "of", "and", "empire", "dominion", "republic", "kingdom", "principality", "free", "cities", "city", "league", "compact", "holdings", "federation",
  "realm", "state", "union", "duchy", "clan", "clans", "nation", "high", "great", "old", "new", "north", "south", "east", "west", "northern", "southern", "eastern", "western", "central", "guild", "order"]);

/* Index built once per sync: groups, nations and each article's filter values. */
let codexIndex = null;
function buildCodexIndex() {
  const list = Codex.list; const byId = new Map(list.map(a => [a.id, a]));
  const isPlace = a => a && groupOf(a.cls) === "places";
  const nations = list.filter(a => groupOf(a.cls) === "factions" && (NATION_WORD.test(a.title) || ((a.f && a.f.val) || []).some(v => /type/i.test(v[0]) && NATION_TYPE.test(v[1]))));
  const nationIds = new Set(nations.map(n => n.id));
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
    const g = groupOf(a.cls); const f = { group: g, kind: clsName(a.cls), nation: new Set(), region: new Set(), terrain: new Set(), type: new Set(), cat: a.cat || "" };
    const up = g === "places" ? ancestors(a) : new Set();
    const linked = [a.id, ...up].map(id => byId.get(id)).filter(Boolean);
    for (const x of linked) {
      for (const r of rels(x)) if (nationIds.has(r[1]) && r[1] !== a.id) f.nation.add(byId.get(r[1]).title);
      for (const [n, keys] of nationKeys) if (n.id !== a.id && keys.some(k => k.test(x.title))) f.nation.add(n.title);
    }
    if (g === "people" || g === "items" || g === "factions") for (const r of rels(a)) if (nationIds.has(r[1]) && r[1] !== a.id) f.nation.add(byId.get(r[1]).title);
    for (const id of up) f.region.add(byId.get(id).title);
    const typeVals = ((a.f && a.f.val) || []).filter(v => /type|kind|classification/i.test(v[0])).map(v => v[1]);
    typeVals.forEach(v => f.type.add(v.replace(/^./, c => c.toUpperCase())));
    if (g === "places") for (const [name, re] of TERRAIN) if (re.test(a.title) || typeVals.some(v => re.test(v))) f.terrain.add(name);
    facet.set(a.id, f);
  }
  codexIndex = { at: Codex.syncedAt + ":" + list.length, facet, nations };
  return codexIndex;
}
function cIndex() { const k = Codex.syncedAt + ":" + Codex.list.length; return codexIndex && codexIndex.at === k ? codexIndex : buildCodexIndex(); }

/* Filter dimensions shown for a group, in order. */
const DIMS = { places: [["nation", "Nation"], ["region", "Inside"], ["terrain", "Terrain"], ["kind", "Kind"], ["type", "Type"]],
  people: [["nation", "Nation"], ["kind", "Kind"], ["type", "Type"]], factions: [["kind", "Kind"], ["type", "Type"], ["nation", "Nation"]],
  items: [["kind", "Kind"], ["type", "Type"], ["nation", "Nation"]], magic: [["kind", "Kind"], ["type", "Type"]], history: [["kind", "Kind"], ["type", "Type"]], other: [["kind", "Kind"], ["type", "Type"]] };
const dimVals = (f, d) => d === "kind" ? [f.kind] : d === "cat" ? (f.cat ? [f.cat] : []) : [...f[d]];

let codexGroup = "", codexSel = {};
function codexPick(group) { codexGroup = group; codexSel = {}; codexQuery = ""; }
function selected(d) { return codexSel[d] || (codexSel[d] = new Set()); }
function passes(f, skipDim) {
  for (const [d, set] of Object.entries(codexSel)) {
    if (d === skipDim || !set.size) continue;
    if (!dimVals(f, d).some(v => set.has(v))) return false;
  }
  return true;
}

function renderCodexAethel(head) {
  const n = Codex.list.length;
  const top = `<div class="row" style="margin-bottom:8px"><div class="grow small mute">${n ? `${n} articles${Codex.syncedAt ? ", synced " + ago(Codex.syncedAt) : ""}` : "Nothing synced yet."}</div>
    <button class="btn sm" data-act="codexSync" ${WA.ready() ? "" : "disabled"}>${svg("sync").replace("<svg", '<svg width="16" height="16" style="stroke:currentColor;fill:none;stroke-width:2"')} Sync</button></div>`;
  const stale = n && Codex.list.some(a => !a.f && !a.hidden) ? `<p class="small mute" style="margin:0 0 8px">Tap Sync once more so places can be sorted by nation and region.</p>` : "";
  if (!codexGroup) {
    const idx = cIndex(); const counts = {};
    for (const a of Codex.list) { const g = idx.facet.get(a.id).group; counts[g] = (counts[g] || 0) + 1; }
    const tiles = CODEX_GROUPS.filter(g => counts[g[0]]).map(([k, l, sig]) => `<button class="gtile" data-act="codexGroup" data-k="${k}">${sigilSvg(sig)}<b>${l}</b><span>${counts[k]}</span></button>`).join("");
    return head + top + stale + `<div class="searchbox"><input id="cq" type="search" placeholder="Search all of Aethel" value="${esc(codexQuery)}" autocomplete="off"></div>
      <div id="cgrid" class="gtiles">${tiles}</div><div id="cres"></div><p class="small mute">Content from World Anvil. Manaslate isn't made by World Anvil.</p>`;
  }
  const g = CODEX_GROUPS.find(x => x[0] === codexGroup);
  return head + top + stale + `<div class="row" style="margin-bottom:8px"><button class="btn sm ghost" data-act="codexGroup" data-k="">\u2190 All groups</button><h2 class="grow" style="margin:0;color:var(--accent);font-size:1.1rem">${g[1]}</h2></div>
    <div class="searchbox"><input id="cq" type="search" placeholder="Search ${g[1].toLowerCase()}" value="${esc(codexQuery)}" autocomplete="off"></div>
    <div id="cfac"></div><div id="cres"></div><p class="small mute">Content from World Anvil. Manaslate isn't made by World Anvil.</p>`;
}

function codexLi(a, label) {
  return `<button class="li" data-act="waView" data-id="${esc(a.id)}"><span class="t"><b>${esc(a.title)}</b><span class="mute">${esc(label)}</span></span></button>`;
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
      return `<div class="facet"><div class="fl">${label}${selected(d).size ? ` <button class="linkbtn" data-clr="${d}">clear</button>` : ""}</div><div class="chips">${(many ? vals.slice(0, 8) : vals).map(([v, c]) =>
        `<button class="chip ${selected(d).has(v) ? "on" : ""}" data-fd="${d}" data-fv="${esc(v)}">${esc(v)} <span class="cnt">${c}</span></button>`).join("")}${many ? `<button class="chip" data-more="${d}">+ ${vals.length - 8} more</button>` : ""}</div></div>`;
    }).join("");
  };
  const draw = () => {
    codexQuery = q.value;
    const res = $("#cres"); const term = q.value.trim();
    if (!Codex.list.length) { res.innerHTML = `<div class="empty">Sync to pull the Codex from World Anvil.</div>`; return; }
    if (!codexGroup) {
      $("#cgrid").classList.toggle("hide", !!term);
      if (!term) { res.innerHTML = ""; return; }
      const list = search(Codex.list, term, a => a.title + " " + a.tags, 80);
      res.innerHTML = list.length ? `<div class="card"><div class="list">${list.map(a => codexLi(a, [CODEX_GROUPS.find(g => g[0] === idx.facet.get(a.id).group)[1], clsName(a.cls)].join(" \u00b7 "))).join("")}</div></div>` : `<div class="empty">No match. Try fewer letters.</div>`;
      return;
    }
    const inGroup = Codex.list.filter(a => idx.facet.get(a.id).group === codexGroup);
    drawFacets(inGroup);
    let list = inGroup.filter(a => passes(idx.facet.get(a.id)));
    if (term) list = search(list, term, a => a.title + " " + a.tags, 150);
    else list = list.slice().sort((x, y) => x.title.localeCompare(y.title));
    if (!list.length) { res.innerHTML = `<div class="empty">Nothing matches. Clear a filter or try fewer letters.</div>`; return; }
    // Sections: places by nation, the rest by kind (when there's more than one).
    const sectionOf = a => { const f = idx.facet.get(a.id); if (codexGroup === "places") return [...f.nation].sort()[0] || "Elsewhere"; return f.kind; };
    const sections = new Map();
    for (const a of list) { const s = term ? "" : sectionOf(a); if (!sections.has(s)) sections.set(s, []); sections.get(s).push(a); }
    const keys = [...sections.keys()].sort((x, y) => (x === "Elsewhere") - (y === "Elsewhere") || x.localeCompare(y));
    const sub = a => { const f = idx.facet.get(a.id); return [f.kind, ...[...f.region].slice(0, 1), ...[...f.terrain].slice(0, 2)].filter(Boolean).join(" \u00b7 "); };
    res.innerHTML = keys.length === 1 ? `<div class="card"><div class="list">${list.map(a => codexLi(a, sub(a))).join("")}</div></div>`
      : keys.map(k => `<div class="card"><h2>${esc(k)} <small class="grow"></small><small>${sections.get(k).length}</small></h2><div class="list">${sections.get(k).map(a => codexLi(a, sub(a))).join("")}</div></div>`).join("");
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

/* Add to inventory > Aethel lists only things a character can carry. */
function waItems() { return Codex.list.filter(a => ITEM_CLASSES.includes(a.cls)); }
