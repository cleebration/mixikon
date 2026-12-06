// node --test test/  – Vorschaubild für geteilte Links (Auftrag 447)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

test("og-image.png liegt in public und ist 1200x630", () => {
  const b = readFileSync(new URL("../public/og-image.png", import.meta.url));
  assert.equal(b.toString("ascii", 1, 4), "PNG");
  assert.equal(b.readUInt32BE(16), 1200);
  assert.equal(b.readUInt32BE(20), 630);
  assert.ok(statSync(new URL("../public/og-image.png", import.meta.url)).size < 300000);
});

for (const seite of ["index.html", "spiel.html"]) {
  test(`${seite} hat og:image + twitter:card`, () => {
    const h = readFileSync(new URL(`../public/${seite}`, import.meta.url), "utf8");
    assert.match(h, /<meta property="og:image" content="https:\/\/mixikon\.com\/og-image\.png">/);
    assert.match(h, /<meta name="twitter:card" content="summary_large_image">/);
  });
}
