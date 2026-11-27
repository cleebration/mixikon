// cleebration Markenspiel (kofferwort) – keine Abhängigkeiten. Claude, Chat MyProj Eggstra, 08.11.2026.
// 2026-11-14 (Projekt Game Spiele): 43 geprüfte Kofferwörter (kofferwoerter.js) + Tagesrätsel mit Hinweisen, Serie und Teilen.
// 2026-11-27 (Auftrag 446, nach dem Muster von Auftrag 441): Oberfläche DE/EN (Cookie cleeb_lang), Statistik mit Serie/längster Serie,
//   Serie lebt bis zum Folgetag, Ereignisse an den Store (produkt 'kofferwort'), cleebration-Tipp nach dem Lösen. Spielinhalt unverändert.
import { KOFFERWOERTER, falsche, tagesNummer, tagesWort, passt } from "./kofferwoerter.js";
const lies = (k, f) => { try { const v = localStorage.getItem(k); return v == null ? f : JSON.parse(v) } catch { return f } };
const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const mischen = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
let actx = null;
function audio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch { actx = null } return actx }
function ton(f, dauer = .15, typ = 'triangle', laut = .2, wann = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + wann, o = a.createOscillator(), g = a.createGain();
  o.type = typ; o.frequency.value = f; g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dauer + .02);
}
const $ = (s, el = document) => el.querySelector(s);
const CSS = `
.sp{background:var(--sp-bg,#16131F);color:var(--sp-ink,#F5F2FF);border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:12px;font-family:var(--sp-font-body,system-ui,sans-serif);max-width:760px;margin:0 auto;min-height:380px}
.sp-hud{display:flex;flex-wrap:wrap;gap:8px;font-size:.88rem}
.sp-hud span{background:rgba(255,255,255,.1);padding:4px 10px;border-radius:8px;font-variant-numeric:tabular-nums}
.sp-mitte{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}
.sp-hinweis{font-size:.88rem;opacity:.75;margin:0}
.sp-btn{font:700 1rem var(--sp-font-body,system-ui,sans-serif);border:0;border-radius:12px;padding:11px 20px;cursor:pointer;background:var(--sp-akzent,#E8443A);color:var(--sp-akzent-ink,#fff)}
.sp-btn:focus-visible,.sp button:focus-visible{outline:3px solid var(--sp-akzent2,#F2A30E);outline-offset:2px}
.sp canvas{display:block;width:100%;height:auto;border-radius:12px;touch-action:manipulation;user-select:none;-webkit-user-select:none;max-width:100%}
.sp-gross{font-family:var(--sp-font-display,inherit);font-size:clamp(1.3rem,5vw,2rem);line-height:1.15}
@media(prefers-reduced-motion:reduce){.sp *{transition:none!important;animation:none!important}}
`;
function stil(extra = '') {
  if (!document.getElementById('sp-stil')) { const s = document.createElement('style'); s.id = 'sp-stil'; s.textContent = CSS; document.head.appendChild(s) }
  if (extra) { const s = document.createElement('style'); s.textContent = extra; document.head.appendChild(s) }
}

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KOFFER = KOFFERWOERTER.map((e) => [e[0], e[1], e[2], falsche(e)]);

// ---------- Texte (Oberfläche DE/EN; die Kofferwörter selbst bleiben deutsch) ----------
const mitH = (n) => n === 1 ? "1 Hinweis" : n + " Hinweisen";
const withH = (n) => n === 1 ? "1 hint" : n + " hints";
export const TXT = {
  de: {
    docTitle: "Kofferwort-Raten – Mixikon", zurueck: "Zum Lexikon", titel: "Kofferwort-Raten",
    lead: "Zwei Wörter, ein Koffer: Welches Kofferwort entsteht, wenn man sie zusammenpackt? Acht Wörter pro Runde – oder das Tagesrätsel: jeden Tag ein Kofferwort, das du wieder auspackst. Für alle dasselbe.",
    noscript: "Für das Spiel braucht dein Browser JavaScript.", eigene: "Eigene Kofferwörter bauen?", generator: "Zum Generator",
    fuss: "Ein Kunstprojekt von", mehr: "Mehr Spiele", mxImp: "Impressum & Datenschutz", imp: "Impressum", ds: "Datenschutz",
    deutsch: "", tabRaten: "Raten", tabTag: "Tagesrätsel",
    wortVon: (i, n) => `Wort ${i}/${n}`, punkte: "Punkte", serie: "Serie", rekord: "Rekord",
    frageRaten: "Welches Kofferwort steckt in den beiden Wörtern?", ergebnis: (p, n) => `${p} von ${n} richtig`, neueRunde: "Neue Runde",
    tagNr: (n) => `Tagesrätsel Nr. ${n}`, hinweise: "Hinweise", frageTag: "Aus welchen zwei Wörtern ist dieses Kofferwort gemischt?",
    wortN: (i) => `Wort ${i}`, pruefen: "Prüfen", hinweis: "Hinweis", aufloesen: "Auflösen",
    h1: (a, b) => `Anfangsbuchstaben: <b>${a}…</b> und <b>${b}…</b>`,
    h2: (la, lb, a, b) => `Länge: ${la} und ${lb} Buchstaben – <b>${a}…</b> und <b>${b}…</b>`,
    h3: (a, b) => `Fast geschenkt: <b>${a}_</b> und <b>${b}_</b>`,
    geloest: "Gelöst! 🎉", aufgeloest: "Aufgelöst.", morgen: "Morgen gibt es ein neues Wort.",
    teilen: "Ergebnis teilen", weiter: "Weiterraten", kopiert: "Kopiert!",
    dayline: (d) => `Heute, ${d} – für alle dasselbe Wort.`,
    streakLine: (n) => n > 1 ? `${n} Tage in Folge 🔥` : n === 1 ? "Serie gestartet – morgen weiter!" : "Serie unterbrochen – morgen neu starten!",
    stats: "Statistik", streak: "Tage in Folge", beststreak: "längste Serie", solved: "gelöst", played: "gespielt",
    ohneHinweis: "davon ohne Hinweis", rekordRaten: "Rekord beim Raten (von 8)", close: "Schließen",
    statusOhne: "ohne Hinweis gelöst ⭐", statusMit: (n) => `gelöst mit ${mitH(n)} 💡`, statusAuf: "aufgelöst",
    shareText: (nr, status, serie) => `Mixikon Tagesrätsel Nr. ${nr} 🧳 ${status}${serie > 1 ? ` · 🔥${serie}` : ""} – mixikon.com/spiel#tag`,
  },
  en: {
    docTitle: "Kofferwort quiz – Mixikon", zurueck: "To the lexicon", titel: "Kofferwort quiz",
    lead: "Two words, one suitcase: which blend word do you get when you pack them together? Eight words per round – or the daily puzzle: one blend word a day for you to unpack. The same for everyone.",
    noscript: "This game needs JavaScript.", eigene: "Build your own blend words?", generator: "Open the generator",
    fuss: "An art project by", mehr: "More games", mxImp: "Legal notice & privacy", imp: "Legal notice", ds: "Privacy",
    deutsch: "German word puzzle: the blend words and answers are German (a few are English loanwords).",
    tabRaten: "Quiz", tabTag: "Daily puzzle",
    wortVon: (i, n) => `Word ${i}/${n}`, punkte: "Points", serie: "Streak", rekord: "Best",
    frageRaten: "Which blend word is hiding in these two words?", ergebnis: (p, n) => `${p} of ${n} correct`, neueRunde: "New round",
    tagNr: (n) => `Daily puzzle #${n}`, hinweise: "Hints", frageTag: "Which two words were blended into this word?",
    wortN: (i) => `Word ${i}`, pruefen: "Check", hinweis: "Hint", aufloesen: "Reveal",
    h1: (a, b) => `First letters: <b>${a}…</b> and <b>${b}…</b>`,
    h2: (la, lb, a, b) => `Length: ${la} and ${lb} letters – <b>${a}…</b> and <b>${b}…</b>`,
    h3: (a, b) => `Almost there: <b>${a}_</b> and <b>${b}_</b>`,
    geloest: "Solved! 🎉", aufgeloest: "Revealed.", morgen: "A new word comes tomorrow.",
    teilen: "Share result", weiter: "Keep playing", kopiert: "Copied!",
    dayline: (d) => `Today, ${d} – the same word for everyone.`,
    streakLine: (n) => n > 1 ? `${n} days in a row 🔥` : n === 1 ? "Streak started – come back tomorrow!" : "Streak broken – start again tomorrow!",
    stats: "Statistics", streak: "days in a row", beststreak: "longest streak", solved: "solved", played: "played",
    ohneHinweis: "of which without hints", rekordRaten: "Best quiz round (of 8)", close: "Close",
    statusOhne: "solved without hints ⭐", statusMit: (n) => `solved with ${withH(n)} 💡`, statusAuf: "revealed",
    shareText: (nr, status, serie) => `Mixikon daily puzzle #${nr} 🧳 ${status}${serie > 1 ? ` · 🔥${serie}` : ""} – mixikon.com/spiel#tag`,
  },
};

// Sprache: Cookie der cleebration-Leiste, sonst die auf mixikon.com gewählte Sprache, sonst Browser
export const sprache = () => {
  try { const m = document.cookie.match(/(?:^|; )cleeb_lang=(de|en)/); if (m) return m[1] } catch {}
  try { const s = localStorage.getItem("mixikon-lang"); if (s === "de" || s === "en") return s } catch {}
  return (typeof navigator !== "undefined" && (navigator.language || "de").toLowerCase().startsWith("de")) ? "de" : "en";
};
// Ereignisse an den Store (ohne Personenbezug)
export const ereignis = art => { try { navigator.sendBeacon && navigator.sendBeacon('https://store.cleebration.com/api/v1/ereignis', new Blob([JSON.stringify({ produkt: 'kofferwort', ereignis: art })], { type: 'application/json' })) } catch (e) {} };

// ---------- Serie & Statistik (Tagesnummer statt Datum, sonst wie Vorbild) ----------
export const leereStatistik = () => ({ gespielt: 0, geloest: 0, ohneHinweis: 0, serie: 0, beste: 0, letzter: null });
export function addDailyWin(st, nr, hinweise = 0) {
  if (st.letzter === nr) return st;
  st.serie = st.letzter === nr - 1 ? st.serie + 1 : 1;
  st.beste = Math.max(st.beste || 0, st.serie); st.letzter = nr;
  st.geloest = (st.geloest || 0) + 1; if (!hinweise) st.ohneHinweis = (st.ohneHinweis || 0) + 1;
  return st;
}
export const currentStreak = (st, nr) => (st.letzter === nr || st.letzter === nr - 1) ? st.serie : 0;
// Übernahme aus dem bisherigen Tagesverlauf (mixikon-tag), damit bestehende Serien erhalten bleiben
export function ausVerlauf(alle) {
  const st = leereStatistik();
  for (const nr of Object.keys(alle || {}).map(Number).filter(Number.isFinite).sort((a, b) => a - b)) {
    const t = alle[nr]; st.gespielt++;
    if (t && t.fertig && !t.aufgegeben) addDailyWin(st, nr, t.hinweise);
  }
  return st;
}
// Kalendertag einer Tagesnummer (Nr. 1 = 14.11.2026, Wiener Zeit)
export const tagesDatum = (nr) => new Date(Date.parse("2026-11-14T12:00:00Z") + (nr - 1) * 86400000).toISOString().slice(0, 10);
export function teilText(L, nr, st, serie) {
  const T = TXT[L];
  return T.shareText(nr, st.aufgegeben ? T.statusAuf : st.hinweise ? T.statusMit(st.hinweise) : T.statusOhne, st.aufgegeben ? 0 : serie);
}
export const HINWEISE = (T, e) => [
  () => T.h1(esc(e[0][0].toUpperCase()), esc(e[1][0].toUpperCase())),
  () => T.h2(e[0].length, e[1].length, esc(e[0].slice(0, 3)), esc(e[1].slice(0, 3))),
  () => T.h3(esc(e[0].slice(0, -1)), esc(e[1].slice(0, -1))),
];

function tipp(ort) {
  if (!ort || ort.firstChild) return;
  const t = document.createElement('cleebration-tipp'); t.setAttribute('tool', 'kofferwort'); t.setAttribute('anlass', 'geloest'); ort.appendChild(t);
}

// mount(root, { tippOrt, sprache }) → { statistik(), setzeSprache(L), stopp() }
export function mount(root, opts = {}) {
  stil(`.mx-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:100%;max-width:520px}
@media(max-width:480px){.mx-opts{grid-template-columns:1fr}}
.mx-opts button{font:700 1.05rem var(--sp-font-body,system-ui);padding:14px 8px;border-radius:12px;border:1.5px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:inherit;cursor:pointer;overflow-wrap:anywhere}
.mx-opts button.richtig{background:var(--sp-ok,#2E9E5B);border-color:var(--sp-ok,#2E9E5B)}
.mx-opts button.falsch{background:var(--sp-akzent,#E8443A);border-color:var(--sp-akzent,#E8443A)}
.mx-teile{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;overflow-wrap:anywhere}.mx-teile b{color:var(--sp-akzent2,#F2A30E);font-weight:400}
.mx-tabs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.mx-tabs button{font:700 .95rem var(--sp-font-body,system-ui);padding:8px 16px;border-radius:999px;border:1.5px solid rgba(255,255,255,.25);background:transparent;color:inherit;cursor:pointer}
.mx-tabs button[aria-selected="true"]{background:var(--sp-akzent2,#7D9BFF);border-color:var(--sp-akzent2,#7D9BFF);color:#11131F}
.mx-wort{font-family:var(--sp-font-display,inherit);font-size:clamp(1.8rem,8vw,3.2rem);letter-spacing:.04em;color:var(--sp-akzent2,#7D9BFF);overflow-wrap:anywhere;max-width:100%}
.mx-felder{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;width:100%}
.mx-felder input{font:600 1.1rem var(--sp-font-body,system-ui);padding:12px 14px;border-radius:12px;border:1.5px solid rgba(255,255,255,.3);background:rgba(255,255,255,.07);color:inherit;width:min(14em,100%);min-width:0}
.mx-felder input.ok{border-color:var(--sp-ok,#2E9E5B);background:rgba(46,158,91,.25)}
.mx-felder input.nein{border-color:var(--sp-akzent,#E8443A);animation:mxwackel .3s}
@keyframes mxwackel{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.mx-knoepfe{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.mx-zweit{background:transparent!important;border:1.5px solid rgba(255,255,255,.35)!important;color:inherit!important}
.mx-hinweise{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px;font-size:.95rem;opacity:.9}
.mx-de{margin:0;font-size:.85rem;padding:6px 12px;border-radius:10px;background:rgba(255,255,255,.08);text-align:center}
.mx-dlg{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.5);padding:16px}
.mx-dlg>div{background:var(--sp-bg,#16131F);color:var(--sp-ink,#F5F2FF);border-radius:18px;padding:20px;width:min(420px,100%);font-family:var(--sp-font-body,system-ui);display:flex;flex-direction:column;gap:14px;text-align:center}
.mx-dlg h2{margin:0;font:700 1.3rem var(--sp-font-display,inherit)}
.mx-gross{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.mx-gross b{display:block;font:700 1.8rem var(--sp-font-display,inherit);color:var(--sp-akzent2,#7D9BFF)}
.mx-gross span{font-size:.8rem;opacity:.8}
.mx-dlg p{margin:0;font-size:.95rem;opacity:.9}`);
  let L = opts.sprache || sprache(), T = TXT[L];
  root.classList.add("sp");
  root.innerHTML = `<div class="mx-tabs" role="tablist"><button role="tab" data-tab="raten"></button><button role="tab" data-tab="tag"></button></div><p class="mx-de" hidden></p><div class="mx-platz" style="display:flex;flex-direction:column;gap:12px;flex:1;min-width:0"></div>`;
  const platz = $(".mx-platz", root);
  const dlg = document.createElement("div"); dlg.className = "mx-dlg"; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true");
  dlg.setAttribute("style", root.getAttribute("style") || ""); // Farben/Schriften des Spiels auch im Dialog
  document.body.appendChild(dlg);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.style.display = "none" });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") dlg.style.display = "none" });
  const ctx = { T: () => T, L: () => L, tipp: () => tipp(opts.tippOrt), statistik };
  let ansicht = null, tab = null;
  function kopf() {
    root.querySelectorAll(".mx-tabs button").forEach((b) => { b.textContent = T[b.dataset.tab === "tag" ? "tabTag" : "tabRaten"]; b.setAttribute("aria-selected", String(b.dataset.tab === tab)) });
    const de = $(".mx-de", root); de.textContent = T.deutsch; de.hidden = !T.deutsch;
  }
  function zeige(t) {
    if (ansicht) ansicht.stopp();
    tab = t; kopf();
    ansicht = t === "tag" ? tagesraetsel(platz, ctx) : raten(platz, ctx);
    if (history.replaceState) history.replaceState(null, "", t === "tag" ? "#tag" : location.pathname + location.search);
  }
  function statistik() {
    const st = lies("mixikon-statistik", null) || leereStatistik(), nr = tagesNummer();
    dlg.innerHTML = `<div><h2>${esc(T.stats)}</h2>
      <div class="mx-gross"><div><b>${currentStreak(st, nr)}</b><span>${esc(T.streak)}</span></div><div><b>${st.beste || 0}</b><span>${esc(T.beststreak)}</span></div><div><b>${st.geloest || 0}</b><span>${esc(T.solved)}</span></div></div>
      <p>${esc(T.played)}: ${st.gespielt || 0} · ${esc(T.ohneHinweis)}: ${st.ohneHinweis || 0}</p>
      <p>${esc(T.rekordRaten)}: ${lies("mixikon-spiel-rekord", 0)}</p>
      <div class="mx-knoepfe"><button class="sp-btn" type="button" data-zu>${esc(T.close)}</button></div></div>`;
    dlg.style.display = "flex"; $("[data-zu]", dlg).onclick = () => (dlg.style.display = "none"); $("[data-zu]", dlg).focus();
    ereignis("statistik");
  }
  root.querySelectorAll(".mx-tabs button").forEach((b) => (b.onclick = () => zeige(b.dataset.tab)));
  zeige(location.hash === "#tag" ? "tag" : "raten");
  return {
    statistik,
    setzeSprache(n) { if (!TXT[n] || n === L) return; L = n; T = TXT[L]; kopf(); if (ansicht) ansicht.zeichne(); if (dlg.style.display === "flex") statistik(); },
    stopp: () => ansicht && ansicht.stopp(),
  };
}

function raten(root, ctx) {
  const RUNDE = 8;
  let runde, i, punkte, serie, rek = lies("mixikon-spiel-rekord", 0), gesperrt, timer;
  const neu = () => { runde = mischen(KOFFER).slice(0, RUNDE).map((e) => ({ e, opts: mischen([e[2], ...e[3]]) })); i = 0; punkte = 0; serie = 0; zeichne(); ereignis("spiel-gestartet"); };
  function zeichne() {
    const T = ctx.T();
    if (i >= runde.length) {
      root.innerHTML = `<div class="sp-mitte"><div class="sp-gross">${esc(T.ergebnis(punkte, runde.length))}</div><p class="sp-hinweis">${esc(T.rekord)}: ${rek}</p><div class="mx-knoepfe"><button class="sp-btn" data-neu>${esc(T.neueRunde)}</button><button class="sp-btn mx-zweit" type="button" data-stat>${esc(T.stats)}</button></div></div>`;
      $("[data-neu]", root).onclick = neu; $("[data-stat]", root).onclick = ctx.statistik; return;
    }
    const { e: [a, b, ok], opts } = runde[i];
    root.innerHTML = `<div class="sp-hud"><span>${esc(T.wortVon(i + 1, runde.length))}</span><span>${esc(T.punkte)} ${punkte}</span><span>${esc(T.serie)} ${serie}</span><span>${esc(T.rekord)} ${rek}</span></div>
      <div class="sp-mitte"><div class="sp-gross mx-teile"><span>${esc(a)}</span><b>+</b><span>${esc(b)}</span><b>=</b><span>?</span></div>
      <div class="mx-opts">${opts.map((o) => `<button type="button" data-w="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <p class="sp-hinweis">${esc(T.frageRaten)}</p></div>`;
    gesperrt = false;
    root.querySelectorAll(".mx-opts button").forEach((btn) => (btn.onclick = () => {
      if (gesperrt) return; gesperrt = true;
      const t = btn.dataset.w === ok;
      btn.classList.add(t ? "richtig" : "falsch");
      if (!t) root.querySelectorAll(".mx-opts button").forEach((x) => { if (x.dataset.w === ok) x.classList.add("richtig"); });
      if (t) { punkte++; serie++; ton(880); ton(1320, 0.2, "triangle", 0.15, 0.08); } else { serie = 0; ton(180, 0.25, "square", 0.08); }
      timer = setTimeout(() => {
        i++;
        if (i >= runde.length) { if (punkte > rek) { rek = punkte; schreib("mixikon-spiel-rekord", rek); } ereignis("spiel-geloest"); ctx.tipp(); }
        zeichne();
      }, 900);
    }));
  }
  neu();
  return { stopp: () => clearTimeout(timer), zeichne: () => { if (!gesperrt || i >= runde.length) zeichne() } };
}

// Tagesrätsel: ein Kofferwort am Tag, beide Teilwörter finden. Bis zu 3 Hinweise, dann Auflösung.
function tagesraetsel(root, ctx) {
  const nr = tagesNummer(), e = tagesWort(nr), schluessel = "mixikon-tag";
  const alle = lies(schluessel, {});
  let stat = lies("mixikon-statistik", null);
  if (!stat) { stat = ausVerlauf(alle); schreib("mixikon-statistik", stat); }
  const neuHeute = !alle[nr];
  const st = alle[nr] || { gefunden: [false, false], hinweise: 0, fertig: false, aufgegeben: false };
  const sichern = () => { alle[nr] = st; for (const k of Object.keys(alle)) if (+k < nr - 60) delete alle[k]; schreib(schluessel, alle); };
  if (neuHeute) { sichern(); stat.gespielt++; schreib("mixikon-statistik", stat); ereignis("tagesraetsel-gestartet"); }
  const serie = () => currentStreak(stat, nr);
  function geschafft() {
    st.fertig = true; sichern();
    if (!st.aufgegeben) { addDailyWin(stat, nr, st.hinweise); schreib("mixikon-statistik", stat); ereignis("tagesraetsel-geloest"); ctx.tipp(); }
  }
  function teilen() {
    ereignis("geteilt");
    const txt = teilText(ctx.L(), nr, st, serie());
    if (navigator.share) navigator.share({ text: txt }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { const k = $("[data-teilen]", root); if (k) k.textContent = ctx.T().kopiert; }, () => {});
  }
  function zeichne() {
    const T = ctx.T(), L = ctx.L(), fertig = st.fertig, HINWEIS = HINWEISE(T, e);
    const datum = new Date(tagesDatum(nr) + "T12:00:00Z").toLocaleDateString(L === "de" ? "de-AT" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
    root.innerHTML = `<div class="sp-hud"><span>${esc(T.tagNr(nr))}</span><span>${esc(T.hinweise)} ${st.hinweise}/3</span><span>${esc(T.serie)} ${serie()}</span></div>
      <div class="sp-mitte"><p class="sp-hinweis">${esc(T.dayline(datum))}</p><p class="sp-hinweis">${esc(T.frageTag)}</p>
      <div class="mx-wort" lang="de">${esc(e[2])}</div>
      <form class="mx-felder" data-form autocomplete="off">
        ${[0, 1].map((i) => `<input name="w${i}" lang="de" aria-label="${esc(T.wortN(i + 1))}" placeholder="${esc(T.wortN(i + 1))}" ${st.gefunden[i] || fertig ? `value="${esc(e[i])}" readonly class="ok"` : ""} autocapitalize="off" spellcheck="false">`).join("")}
        ${fertig ? "" : `<button class="sp-btn" type="submit">${esc(T.pruefen)}</button>`}
      </form>
      <ul class="mx-hinweise">${HINWEIS.slice(0, fertig ? 0 : st.hinweise).map((h) => `<li>💡 ${h()}</li>`).join("")}</ul>
      ${fertig ? `<div class="sp-gross">${esc(st.aufgegeben ? T.aufgeloest : T.geloest)}</div>
        <p class="sp-hinweis"><span lang="de">${esc(e[0])} + ${esc(e[1])} = ${esc(e[2])}</span>. ${esc(T.morgen)}</p>
        ${st.aufgegeben ? "" : `<p class="sp-hinweis">${esc(T.streakLine(serie()))}</p>`}
        <div class="mx-knoepfe"><button class="sp-btn" type="button" data-teilen>${esc(T.teilen)}</button><button class="sp-btn mx-zweit" type="button" data-stat>${esc(T.stats)}</button><button class="sp-btn mx-zweit" type="button" data-raten>${esc(T.weiter)}</button></div>`
        : `<div class="mx-knoepfe">${st.hinweise < 3 ? `<button class="sp-btn mx-zweit" type="button" data-hinweis>${esc(T.hinweis)}</button>` : ""}<button class="sp-btn mx-zweit" type="button" data-auf>${esc(T.aufloesen)}</button></div>`}
      </div>`;
    const f = $("[data-form]", root);
    if (!fertig) {
      f.onsubmit = (ev) => {
        ev.preventDefault();
        let neu = false;
        for (const inp of f.querySelectorAll("input:not([readonly])")) {
          const v = inp.value.trim(); if (!v) continue;
          const treffer = [0, 1].find((i) => !st.gefunden[i] && passt(e, i, v));
          if (treffer != null) { st.gefunden[treffer] = true; neu = true; }
          else { inp.classList.remove("nein"); void inp.offsetWidth; inp.classList.add("nein"); }
        }
        if (neu) { ton(880); if (st.gefunden[0] && st.gefunden[1]) { ton(1320, 0.25, "triangle", 0.15, 0.1); geschafft(); } else sichern(); zeichne(); }
        else ton(180, 0.2, "square", 0.06);
      };
      const h = $("[data-hinweis]", root); if (h) h.onclick = () => { st.hinweise = Math.min(3, st.hinweise + 1); sichern(); zeichne(); };
      $("[data-auf]", root).onclick = () => { st.aufgegeben = true; geschafft(); zeichne(); };
      const leer = f.querySelector("input:not([readonly])"); if (leer) leer.focus({ preventScroll: true });
    } else {
      $("[data-teilen]", root).onclick = teilen;
      $("[data-stat]", root).onclick = ctx.statistik;
      $("[data-raten]", root).onclick = () => { const t = document.querySelector('.mx-tabs [data-tab="raten"]'); if (t) t.click(); };
    }
  }
  zeichne();
  return { stopp: () => {}, zeichne };
}
