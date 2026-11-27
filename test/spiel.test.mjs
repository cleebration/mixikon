// node --test test/  – Kofferwort-Raten (Auftrag 446, Muster Auftrag 441)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KOFFERWOERTER, tagesNummer, tagesWort, passt } from "../public/kofferwoerter.js";
import { TXT, addDailyWin, currentStreak, ausVerlauf, leereStatistik, tagesDatum, teilText, HINWEISE } from "../public/kofferwort-spiel.js";

const html = readFileSync(new URL("../public/spiel.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../public/kofferwort-spiel.js", import.meta.url), "utf8");

test("Bausteine: Leiste, Tipp, Fußzeile, Ereignisse mit Produkt", () => {
  assert.match(html, /store\.cleebration\.com\/leiste\.js/, "Leiste");
  assert.match(html, /store\.cleebration\.com\/tipp\.js/, "Tipp");
  assert.ok(html.includes('<cleebration-leiste tool="kofferwort">'), "Leiste mit Tool-Name");
  assert.match(html, /cleebration\.com\/impressum/, "Impressum cleebration");
  assert.match(html, /cleebration\.com\/datenschutz/, "Datenschutz cleebration");
  assert.match(html, /href="\/impressum\.html"/, "Impressum Mixikon bleibt");
  assert.match(js, /api\/v1\/ereignis/, "Ereignisse");
  assert.ok(js.includes("produkt: 'kofferwort'"), "Ereignis mit Produkt");
  assert.ok(js.includes("cleebration-tipp") && js.includes("'anlass', 'geloest'"), "Tipp nach dem Lösen");
  assert.match(js, /cleeb_lang=\(de\|en\)/, "Sprache über Cookie cleeb_lang");
  for (const e of ["spiel-gestartet", "spiel-geloest", "tagesraetsel-gestartet", "tagesraetsel-geloest", "statistik", "geteilt"])
    assert.ok(js.includes(`ereignis("${e}")`), "Ereignis " + e);
});

test("Texte: DE und EN haben dieselben Schlüssel und Typen, alle data-t vorhanden", () => {
  assert.deepEqual(Object.keys(TXT.de).sort(), Object.keys(TXT.en).sort());
  for (const k of Object.keys(TXT.de)) assert.equal(typeof TXT.de[k], typeof TXT.en[k], "Typ: " + k);
  for (const k of new Set([...html.matchAll(/data-t="([^"]+)"/g)].map((m) => m[1]))) {
    assert.equal(typeof TXT.de[k], "string", "Text fehlt DE: " + k); assert.equal(typeof TXT.en[k], "string", "Text fehlt EN: " + k);
  }
  assert.equal(TXT.de.deutsch, ""); assert.match(TXT.en.deutsch, /German word puzzle/);
  for (const L of ["de", "en"]) for (const [k, v] of Object.entries(TXT[L])) if (typeof v === "function") {
    const t = String(v(3, 4, "a", "b")); assert.ok(t.length > 2 && !/undefined|NaN/.test(t), L + "." + k + ": " + t);
  }
});

test("Tagesrätsel: deterministisch je Datum (Wiener Zeit), für alle gleich", () => {
  assert.equal(tagesNummer(new Date("2026-11-14T10:00:00Z")), 1);
  assert.equal(tagesNummer(new Date("2026-11-27T12:00:00Z")), 14);
  assert.equal(tagesNummer(new Date("2026-11-27T22:59:00Z")), 14, "23:59 Wien noch derselbe Tag");
  assert.equal(tagesNummer(new Date("2026-11-27T23:01:00Z")), 15, "Mitternacht Wien = neuer Tag");
  assert.equal(tagesNummer(new Date("2027-03-28T12:00:00Z")) - tagesNummer(new Date("2027-03-27T12:00:00Z")), 1, "Zeitumstellung");
  const a = tagesWort(tagesNummer(new Date("2026-11-27T08:00:00Z"))), b = tagesWort(tagesNummer(new Date("2026-11-27T20:00:00Z")));
  assert.deepEqual(a, b);
  assert.notDeepEqual(tagesWort(14), tagesWort(15));
  assert.equal(tagesDatum(1), "2026-11-14"); assert.equal(tagesDatum(14), "2026-11-27"); assert.equal(tagesDatum(49), "2027-01-01");
});

test("Tagesrätsel: Zyklus nutzt alle Kofferwörter ohne Wiederholung, Lösungen passen", () => {
  const n = KOFFERWOERTER.length, seen = new Set();
  for (let nr = 1; nr <= n; nr++) seen.add(tagesWort(nr)[2]);
  assert.equal(seen.size, n);
  assert.deepEqual(tagesWort(1), tagesWort(1 + n));
  for (const e of KOFFERWOERTER) { assert.ok(passt(e, 0, e[0].toUpperCase())); assert.ok(passt(e, 1, " " + e[1].toLowerCase() + " ")); }
});

test("Serie: zählt Tage in Folge, lebt bis zum Folgetag, reißt bei Lücke", () => {
  const st = leereStatistik();
  addDailyWin(st, 10); assert.equal(st.serie, 1);
  addDailyWin(st, 10); assert.equal(st.serie, 1, "zweimal am selben Tag zählt nicht doppelt"); assert.equal(st.geloest, 1);
  addDailyWin(st, 11, 2); assert.equal(st.serie, 2); assert.equal(st.ohneHinweis, 1);
  addDailyWin(st, 14); assert.equal(st.serie, 1); assert.equal(st.beste, 2);
  assert.equal(currentStreak(st, 14), 1); assert.equal(currentStreak(st, 15), 1, "gestern gelöst: Serie lebt"); assert.equal(currentStreak(st, 16), 0);
});

test("Statistik: Übernahme aus bisherigem Verlauf, Aufgelöst unterbricht", () => {
  const st = ausVerlauf({ 3: { fertig: true, hinweise: 0 }, 4: { fertig: true, hinweise: 1 }, 5: { fertig: true, aufgegeben: true }, 6: { fertig: true, hinweise: 0 }, 7: { fertig: false } });
  assert.deepEqual(st, { gespielt: 5, geloest: 3, ohneHinweis: 2, serie: 1, beste: 2, letzter: 6 });
});

test("Teilen und Hinweise in beiden Sprachen", () => {
  assert.equal(teilText("de", 14, { hinweise: 0 }, 3), "Mixikon Tagesrätsel Nr. 14 🧳 ohne Hinweis gelöst ⭐ · 🔥3 – mixikon.com/spiel#tag");
  assert.equal(teilText("en", 14, { hinweise: 1 }, 1), "Mixikon daily puzzle #14 🧳 solved with 1 hint 💡 – mixikon.com/spiel#tag");
  assert.match(teilText("de", 2, { aufgegeben: true, hinweise: 3 }, 5), /aufgelöst – /);
  const e = KOFFERWOERTER[0];
  for (const L of ["de", "en"]) { const h = HINWEISE(TXT[L], e).map((f) => f()); assert.equal(h.length, 3); assert.ok(h[0].includes("B…")); }
});
