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
  assert.equal(full.length, 6141);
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
import { additional, pairs, sentences } from "./pairs.js";
import { learning, delayed, sentenceHint } from "./memory.js";
const full = [...bank, ...additional];
test("Nuevas acepciones, retos y reglas con claves estables", () => {
  assert.equal(verbs.length, 133);
  assert.equal(full.length, 6266);
  assert.equal(new Set(full.map((c) => c.id)).size, full.length);
  assert.equal(full.filter((c) => c.m === 12).length, 202);
  for (const l of lessons) {
    assert.equal(l.more.length, 3);
    assert(l.map.every(([w, h]) => w && h));
  }
  for (const c of additional) {
    assert.equal(check(c.a, c), "");
    if (c.options) {
      assert.equal(new Set(c.options).size, 2);
      assert.equal(c.q.replace("___", c.a), c.examples[c.options.indexOf(c.a)]);
    }
  }
  assert.equal(pairs.length, 56);
  assert.equal(
    check(
      "lernen",
      drills.find((c) => c.id === "rule:18a"),
    ),
    "Mayúscula del sustantivo",
  );
  assert.equal(
    check("am Ende der Woche kommt meine Schwester!", sentences[0]),
    "",
  );
  assert.match(
    sentenceHint("Meine Schwester kommt am Ende der Woche", sentences[0]),
    /orden/,
  );
});
test("Refuerzo con evidencia suficiente, rotación y prioridad de los repasos", () => {
  for (const [n, error, slots] of [
    [9, "fallo", 3],
    [10, "fallo", 5],
    [30, "", 2],
  ]) {
    const d = {
      level: "B1.2",
      states: {},
      log: Array.from({ length: n }, () => ({ id: "wissen:0", error })),
    };
    assert.equal(learning(full, d).slots, slots);
    const q = dailyPlan(full, d, 10, t);
    assert.equal(q.filter((c) => c.v.level !== "B1.2").length, slots);
    assert(q.every((c) => levels.indexOf(c.v.level) <= 3));
  }
  const first = dailyPlan(full, { level: "B1.2", log: [], states: {} }, 10, t);
  assert(first.some((c) => c.m === 12));
  assert(first.some((c) => c.m === 13));
  assert.equal(first[0].q, "abhängen");
});
test("Los reintentos inmediatos y las pistas no inflan el recuerdo diferido", () => {
  const d = { level: "B1.2", log: [] },
    id = "abhängen:12";
  const add = (day, error = "", hinted = false) =>
    d.log.push({ id, error, hinted, time: new Date(2026, 0, day) });
  add(1);
  add(1);
  assert.equal(delayed(full, d).total, 0);
  add(2, "fallo");
  add(2);
  assert.equal(delayed(full, d).correct, 0);
  add(3, "", true);
  assert.equal(delayed(full, d).correct, 0);
  add(4);
  assert.equal(delayed(full, d).correct, 1);
  assert(!delayed(full, d).ready);
});
test("El avance se propone solo con variedad y recuerdo en distintas fechas", () => {
  const log = [];
  for (let m of [0, 1, 3, 12]) {
    full
      .filter((c) => c.m === m && c.v.level === "B1.2")
      .slice(0, 8)
      .forEach(({ id }, i) => {
        for (const day of [1, 2 + (i % 3)])
          log.push({ id, time: new Date(2026, 0, day), error: "" });
      });
  }
  assert(delayed(full, { log, level: "B1.2" }).ready);
  assert(!delayed(full, { log, level: "B2" }).ready);
});
import { pageOf, mistakes, clean } from "./browse.js";
test("Un fallo corregido permanece en el historial pero sale de los pendientes", () => {
  const events = [
    {
      id: "a",
      error: "Caso",
      time: 1,
      q: "Frage",
      answer: "dem",
      input: "den",
    },
    {
      id: "b",
      error: "Forma",
      time: 2,
      q: "Fuß",
      answer: "Fuß",
      input: "füße",
    },
    {
      id: "a",
      error: "Caso",
      time: 3,
      q: "Frage",
      answer: "dem",
      input: "der",
    },
    { id: "a", time: 4, error: "" },
  ];
  const result = mistakes(events, []);
  assert.equal(result.length, 2);
  assert.equal(result[0].pending, false);
  assert.equal(result[0].events.length, 2);
  assert.equal(result[0].last.time, 3);
  assert.equal(result[1].pending, true);
  assert(result[1].search.includes(clean("FUSS")));
});
test("Una lista grande queda acotada y conserva la última ficha tras borrar", () => {
  const list = Array.from({ length: 1001 }, (_, i) => i);
  assert.deepEqual(pageOf(list, 200).items, [1000]);
  assert.equal(pageOf(list.slice(1), 200).page, 199);
  assert.deepEqual(pageOf([], 10).items, []);
  assert.deepEqual(
    Array.from({ length: 201 }, (_, i) => pageOf(list, i).items).flat(),
    list,
  );
});
import { streak } from "./habits.js";
import { patterns, adapt } from "./reinforce.js";
test("Dos descansos, cambio de hora, repetición y reinicio", () => {
  const date = (n) => new Date(2026, 2, 27 + n, 18);
  const state = (days, n) =>
    streak(
      days.map((t) => ({ time: date(t) })),
      date(n),
    );
  assert.equal(state([0, 0], 1).count, 1);
  assert.equal(state([0], 1).ice, 2);
  assert.equal(state([0], 2).ice, 1);
  assert.equal(state([0, 3], 3).count, 2);
  assert.equal(state([0, 3], 3).ice, 0);
  assert.equal(state([0, 3], 5).count, 0);
  assert.equal(state([0, 3, 5], 5).best, 2);
  assert.equal(state([0, 3, 5], 5).ice, 2);
});
test("Recaída y recuperación se miden en fechas distintas, sin pista", () => {
  const entry = (n, error = "", hinted = false) => ({
    id: "a",
    error,
    hinted,
    time: new Date(2026, 4, n),
  });
  const log = [entry(1, "caso"), entry(1, "caso")];
  const get = () => patterns(log).get("a");
  assert.equal(get().failed, 1);
  log.push(entry(2, "caso"), entry(2), entry(3, "", true), entry(4));
  assert.equal(get().failed, 2);
  assert.equal(get().correct, 1);
  log.push(entry(5));
  assert.equal(get().failed, 0);
});
test("Transferencia a otra tarea real sin desplazar vencidas", () => {
  const a = deck.find((c) => c.id === "sein:0"),
    b = deck.find((c) => c.id === "haben:0");
  const d = {
    log: [1, 2].map((n) => ({
      id: a.id,
      time: new Date(2026, 1, n),
      error: "Fallo",
    })),
    states: { [a.id]: { state: 2 } },
  };
  const choose = (due = []) =>
    adapt([b], due, deck, d, new Date(2026, 1, 6))[0];
  assert.equal(choose().reason, "Refuerzo");
  assert.equal(choose([a]).id, b.id);
  d.log.forEach((e) => (e.error = ""));
  assert.equal(choose().reason, "Un paso más");
  assert.equal(choose().m, 12);
});
import { german, selectVoice } from "./speech.js";
test("Voces locales mejoradas, elección manual y modo sin conexión", () => {
  const voice = (name, lang, localService = true) => ({
    name,
    lang,
    voiceURI: name,
    localService,
  });
  const voices = [
    voice("Compact", "de-DE"),
    voice("Premium", "fr-FR"),
    voice("Anna (mejorada)", "de_DE"),
    voice("Neural", "de-DE", false),
    voice("Anna Premium", "de-DE"),
  ];
  const remote = JSON.stringify(["Neural", "Neural", "de-DE"]);
  assert.equal(german(voices).length, 4);
  assert.equal(selectVoice(voices, ""), voices[4]);
  assert.equal(selectVoice(voices.slice(0, 4), ""), voices[2]);
  assert.equal(selectVoice(voices, remote), voices[3]);
  assert.equal(selectVoice(voices, remote, false), voices[4]);
  assert.equal(selectVoice([voices[3]], remote, false), undefined);
  assert.equal(selectVoice([], remote), undefined);
});
