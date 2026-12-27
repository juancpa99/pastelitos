import test from "node:test";
import assert from "node:assert/strict";
import { verbs, cards } from "./content.js";
import { check, review, recall, plan } from "./memory.js";
const deck = cards(verbs),
  t = new Date("2026-01-01T10:00:00Z");
test("IDs únicos y ejercicios resolubles", () => {
  assert.equal(new Set(deck.map((c) => c.id)).size, deck.length);
  for (let c of deck) {
    assert.equal(check(c.a.split(" / ")[0], c), "", c.id);
    if (c.options) {
      assert(c.options.includes(c.a));
      assert.equal(new Set(c.options).size, c.options.length);
    }
    if (c.m === 6) assert.equal(c.q.replace("___", c.a), c.v.sentence);
    if (c.m === 3)
      assert.equal(
        [...c.v.mask.matchAll(/\[(.*?)\]/g)].map((m) => m[1]).join(" "),
        c.a,
        c.id,
      );
  }
});
test("Formas y casos de referencia", () => {
  for (let [id, value] of [
    ["fahren:form2", "ist gefahren"],
    ["anrufen:form0", "ruft an"],
    ["sich erinnern:6", "an"],
    ["studieren:form2", "hat studiert"],
    ["können:form1", "konnte"],
  ])
    assert.equal(deck.find((c) => c.id === id).a, value);
  assert.equal(verbs.find((v) => v.de === "bestehen").cas, "dativo");
  assert.equal(verbs.find((v) => v.de === "warten").cas, "acusativo");
  assert.equal(
    check(
      "koennen",
      deck.find((c) => c.id === "können:1"),
    ),
    "",
  );
});
test("FSRS separa fallo y éxito y conserva fechas al restaurar", () => {
  let a = review(null, 1, t),
    b = review(null, 4, t);
  assert(a.due < b.due);
  assert(b.stability > a.stability);
  let saved = JSON.parse(JSON.stringify(b));
  assert(recall(saved, t) > recall(saved, b.due));
  assert.deepEqual(review(saved, 3, b.due), review(b, 3, b.due));
});
test("Cola diaria sin anticipar ni repetir lema si hay alternativas", () => {
  let states = { "sein:0": review(null, 1, t), "haben:1": review(null, 4, t) };
  let q = plan(deck, { states, log: [] }, 10, states["sein:0"].due);
  assert.equal(q[0].id, "sein:0");
  assert(!q.some((c) => c.id === "haben:1"));
  assert.equal(new Set(q.map((c) => c.v.id)).size, 10);
});
