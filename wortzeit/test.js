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
import { lessons, drills } from "./grammar.js";
import { conjugate } from "./forms.js";
test("Parámetros iniciales y continuidad de las formas anteriores", () => {
  for (let v of verbs) {
    assert.deepEqual(
      [0, 1, 2].map((t) => conjugate(v, t, 2)),
      [v.present, v.past, v.perfect],
      v.id,
    );
    for (let t = 0; t < 6; t++)
      for (let p = 0; p < 6; p++)
        assert(!conjugate(v, t, p).includes("undefined"));
  }
  for (let [de, t, p, a] of [
    ["sein", 1, 1, "warst"],
    ["sich entscheiden", 3, 1, "hattest dich entschieden"],
    ["abhängen", 0, 1, "hängst ab"],
    ["sich vorbereiten", 5, 4, "werdet euch vorbereitet haben"],
    ["fahren", 5, 3, "werden gefahren sein"],
    ["werden", 1, 4, "wurdet"],
  ])
    assert.equal(
      conjugate(
        verbs.find((v) => v.de === de),
        t,
        p,
      ),
      a,
    );
});
test("Gramática, niveles y mezcla B1.2", () => {
  const full = [...deck, ...drills];
  assert.equal(lessons.length, 23);
  assert.equal(new Set(full.map((c) => c.id)).size, full.length);
  assert.equal(full.length, 3556);
  for (let c of drills) assert.equal(check(c.a, c), "");
  let start = plan(
    full.filter((c) => c.v.level === "B1.2" && c.m !== 8),
    { states: {}, log: [] },
    10,
    t,
  );
  assert(start.some((c) => c.m === 10) && start.some((c) => c.m === 6));
  assert.equal(start[0].q, "abhängen");
});
import { dailyPlan, interleave } from "./memory.js";
import { levels } from "./content.js";
const bank = [...deck, ...drills];
test("Mezcla acumulativa en cada tramo y arranque en B1.2", () => {
  for (const [i, level] of levels.entries()) {
    const q = dailyPlan(bank, { level, states: {}, log: [] }, 10, t);
    assert.equal(q.length, 10);
    assert.equal(q[0].v.level, level);
    assert(q.every((c) => levels.indexOf(c.v.level) <= i));
    assert.equal(q.filter((c) => c.v.level === level).length, i ? 7 : 10);
    if (level === "B1.2")
      assert.deepEqual(
        q.filter((c) => c.v.level !== level).map((c) => c.v.level),
        ["B1", "A2", "A1"],
      );
  }
});
test("Los vencimientos tienen prioridad y se conserva la fecha de las no vencidas", () => {
  let states = { "sehen:0": review(null, 1, t), "sein:0": review(null, 4, t) };
  const q = dailyPlan(
    bank,
    { level: "B1.2", states, log: [] },
    11,
    states["sehen:0"].due,
  );
  assert.equal(q[0].id, "sehen:0");
  assert(!q.some((c) => c.id === "sein:0"));
  assert.equal(q.filter((c) => c.v.level === "B1.2").length, 7);
});
test("Práctica a medida respeta el máximo y admite un único nivel", () => {
  const q = interleave(deck, "B1.2", 10);
  assert.equal(q.filter((c) => c.v.level === "B1.2").length, 7);
  assert.deepEqual(
    interleave(
      deck.filter((c) => c.v.level === "C2"),
      "B1.2",
      10,
    ),
    [],
  );
});
