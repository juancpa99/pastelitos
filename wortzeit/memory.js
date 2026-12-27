import { adapt, patterns } from "./reinforce.js";
import { fsrs, createEmptyCard } from "./fsrs.js";
const engine = fsrs({ request_retention: 0.9, enable_fuzz: false });
export const recall = (card, now = new Date()) =>
  engine.get_retrievability(card, now, false);
export const review = (card, rating, now = new Date()) =>
  engine.next(card || createEmptyCard(now), now, rating).card;
export const norm = (x) =>
  x
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/, "")
    .replace(/\s+/g, " ");
export function check(input, c) {
  let x = norm(input);
  if (
    c.m === 10 &&
    c.lesson?.num === 18 &&
    ["Lesen", "Fahrt", "Lernen"].includes(c.a) &&
    x === norm(c.a) &&
    input.trim()[0] === x[0]
  )
    return "Mayúscula del sustantivo";
  if (!x) return "Sin respuesta";
  const simple = (s) =>
    s
      .replaceAll("ä", "ae")
      .replaceAll("ö", "oe")
      .replaceAll("ü", "ue")
      .replaceAll("ß", "ss");
  if (
    c.m === 12 &&
    simple(norm(input.replace(/[,;.!?]/g, ""))) ===
      simple(norm(c.a.replace(/[,;.!?]/g, "")))
  )
    return "";
  const answers = c.a.split(" / ").map(norm);
  if (answers.some((s) => simple(s) === simple(x))) return "";
  if (c.m === 2 && [c.v.present, c.v.past, c.v.perfect].includes(x))
    return "Otro tiempo";
  if (
    c.v.type.includes("S") &&
    [2, 3].includes(c.m) &&
    (c.tense === undefined || c.tense < 2) &&
    !x.endsWith(c.v.present.split(" ").at(-1))
  )
    return "Forma o prefijo";
  return [
    "Significado",
    "Infinitivo",
    "Conjugación",
    "Forma en contexto",
    "Tiempo",
    "Prefijo",
    "Preposición",
    "Comprensión",
    "Dictado",
    "Asociación",
    "Gramática",
    "Caso",
    "Producción escrita",
    "Contraste",
  ][c.m];
}
export function plan(pool, { states, log }, limit, now = new Date()) {
  const due = pool.filter(
    (c) => states[c.id] && +new Date(states[c.id].due) <= +now,
  );
  let errors = new Map(),
    seen = new Set();
  for (let e of log.slice(-100))
    if (e.error) errors.set(e.id, (errors.get(e.id) || 0) + 1);
  const recurring = due.length ? patterns(log) : new Map();
  let priority = (c) =>
    recall(states[c.id], now) -
    0.03 * Math.min(5, errors.get(c.id) || 0) -
    (recurring.get(c.id)?.failed >= 2 ? 0.12 : 0);
  due.sort((a, b) => priority(a) - priority(b));
  let fresh = pool.filter((c) => !states[c.id]);
  // Rotate retrieval formats within a lemma and interleave verbs.
  let ids = [...new Set(fresh.map((c) => c.v.id))];
  let order = new Map(ids.map((id, i) => [id, i]));
  let last = log.slice(-5).map((e) => e.id.split(":")[0]);
  let rank = (c) => {
    let i = order.get(c.v.id);
    let mode =
      c.v.level === "B1.2" ? [0, 6, 3, 2, 1, 11, 2, 3, 1, 6][i % 10] : i % 4;
    if (c.m === 13) return 4.5 + i * 0.2 + (last.includes(c.v.id) ? 500 : 0);
    if (c.m === 12) return 6 + i * 0.1 + (last.includes(c.v.id) ? 500 : 0);
    if (c.lesson)
      return (
        3.5 +
        ids.filter((id) => /^g[0-9]+$/.test(id)).indexOf(c.v.id) * 5 +
        (last.includes(c.v.id) ? 500 : 0)
      );
    return (
      (last.includes(c.v.id) ? 500 : 0) +
      i +
      ((c.m - mode + 14) % 14) * 0.6 +
      (c.m === 2
        ? ((c.person + (i % 6)) % 6) * 0.02 + ((c.tense + i) % 3) * 0.07
        : 0)
    );
  };
  fresh.sort((a, b) => rank(a) - rank(b));
  let out = [],
    extra = [];
  for (let group of [due, fresh]) {
    for (let c of group) {
      if (seen.has(c.v.id)) extra.push(c);
      else {
        seen.add(c.v.id);
        out.push(c);
      }
    }
    out.push(...extra);
    extra = [];
  }
  return out.slice(0, limit);
}

// Split only new material. Review dates and FSRS grades are independent of this ratio.
import { levels } from "./content.js";
export function interleave(
  list,
  level,
  limit,
  offset = 0,
  rotation = 0,
  slots = 3,
) {
  const previous = levels.slice(0, levels.indexOf(level)).reverse();
  if (!level || !previous.length) return list.slice(0, limit);
  let current = list.filter((c) => !c.v.level || c.v.level === level);
  const lower = previous
    .map((l) => list.filter((c) => c.v.level === l))
    .filter((group) => group.length);
  const result = [];
  function foundation() {
    for (let tries = 0; tries < lower.length; tries++) {
      const c = lower[rotation++ % lower.length].shift();
      if (c) return c;
    }
  }
  for (let i = 0; i < limit; i++) {
    const reinforce = [2, 5, 8, 4, 0]
      .slice(0, slots)
      .includes((i + offset) % 10);
    const card = reinforce
      ? foundation() || current.shift()
      : current.shift() || foundation();
    if (!card) break;
    result.push(card);
  }
  return result;
}
export function dailyPlan(bank, d, limit, now = new Date()) {
  const { states, level } = d;
  const eligible = bank.filter((c) => c.m !== 8);
  const due = plan(
    eligible.filter((c) => states[c.id]),
    d,
    limit,
    now,
  );
  if (due.length >= limit) return due;
  const ceiling = levels.indexOf(level);
  const fresh = eligible.filter(
    (c) =>
      !states[c.id] &&
      (!level || !c.v.level || levels.indexOf(c.v.level) <= ceiling) &&
      (c.m !== 2 ||
        c.tense <= ({ A1: 0, A2: 2, B1: 2, "B1.2": 4 }[level] ?? 5)),
  );
  const prior = eligible.filter(
    (c) => states[c.id] && c.v.level && levels.indexOf(c.v.level) < ceiling,
  ).length;
  const seen = new Set(due.map((c) => c.v.id));
  const ordered = level
    ? [level, ...levels.slice(0, ceiling)].flatMap((l) =>
        plan(
          fresh.filter((c) => (c.v.level || level) === l),
          d,
          fresh.length,
          now,
        ),
      )
    : plan(fresh, d, fresh.length, now);
  // Prefer contextual tasks to isolated translations for foundational material.
  const stats = learning(bank, d);
  const formats = [3, 6, 2, 11, 10];
  const score = (c) => {
    const lower = level && c.v.level && c.v.level !== level;
    const target =
      formats[
        (levels.indexOf(c.v.level) + Math.floor(prior / Math.max(1, ceiling))) %
          formats.length
      ];
    return (
      (seen.has(c.v.id) ? 100 : 0) +
      (stats.weak.get(c.v.id) && c.m === 13
        ? -6
        : stats.weak.get(c.v.id) && [3, 6, 10].includes(c.m)
          ? -2
          : 0) +
      (c.m === 12 && d.states[c.v.id + ":3"]?.state === 2 ? -2 : 0) +
      (lower ? (c.m === target ? 0 : [0, 1, 9].includes(c.m) ? 2 : 1) : 0)
    );
  };
  const first = [],
    more = [];
  for (const c of ordered.sort((a, b) => score(a) - score(b))) {
    if (seen.has(c.v.id)) more.push(c);
    else {
      seen.add(c.v.id);
      first.push(c);
    }
  }
  const next = interleave(
    [...first, ...more],
    level,
    limit - due.length,
    Object.keys(states).length,
    prior,
    stats.slots,
  );
  // Reserve distinct practice formats without changing the level mix.
  const used = new Set([...due, ...next].map((c) => c.v.id));
  for (const [m, preferred] of [
    [10, 1],
    [13, 3],
    [12, 6],
  ]) {
    if (next.length <= preferred || next.some((c) => c.m === m)) continue;
    const available = next
      .map((c, i) => i)
      .filter(
        (i) =>
          i > 0 &&
          ![10, 12, 13].includes(next[i].m) &&
          next[i].v.level === next[preferred].v.level,
      );
    const index = available.includes(preferred) ? preferred : available.at(-1);
    if (index === undefined) continue;
    const target = next[index].v.level;
    const candidates = first
      .concat(more)
      .filter((c) => c.m === m && c.v.level === target && !used.has(c.v.id));
    const replacement =
      candidates.find((c) =>
        m === 12
          ? d.states[c.v.id + ":3"]?.state === 2
          : stats.weak.has(c.v.id) && stats.weak.get(c.v.id) > 0,
      ) || candidates[0];
    if (replacement) {
      used.add(replacement.v.id);
      next[index] = replacement;
    }
  }
  return [...due, ...adapt(next, due, eligible, d, now)];
}

// Last attempts carry more weight. Only recent answers from eligible levels count.
export function learning(deck, d) {
  const byId = new Map(deck.map((c) => [c.id, c]));
  const ceiling = levels.indexOf(d.level);
  const recent = d.log
    .slice(-60)
    .map((e) => [e, byId.get(e.id)])
    .filter(([, c]) => c && (!d.level || levels.indexOf(c.v.level) <= ceiling))
    .slice(-30);
  const lower = recent.filter(
    ([, c]) => c.v.level && levels.indexOf(c.v.level) < ceiling,
  );
  const rate = (arr) =>
    arr.reduce((s, [e], i) => s + (e.error ? 1 : 0) * (i + 1), 0) /
    ((arr.length * (arr.length + 1)) / 2 || 1);
  const risk =
    lower.length >= 4 ? 0.65 * rate(lower) + 0.35 * rate(recent) : rate(recent);
  const slots =
    ceiling < 1
      ? 0
      : recent.length < 10
        ? 3
        : risk >= 0.45
          ? 5
          : risk >= 0.28
            ? 4
            : risk >= 0.12
              ? 3
              : 2;
  const weak = new Map(),
    types = new Map();
  for (const [e, c] of recent) {
    const key = c.v.id;
    weak.set(key, Math.max(0, (weak.get(key) || 0) + (e.error ? 2 : -1)));
    if (e.error) types.set(c.m, 1 + (types.get(c.m) || 0));
  }
  const focus = [...types].sort((a, b) => b[1] - a[1])[0];
  const due = deck.filter(
    (c) => d.states[c.id] && +new Date(d.states[c.id].due) <= Date.now(),
  );
  const consolidated = Object.values(d.states).filter(
    (s) => s.state === 2 && s.scheduled_days >= 7,
  ).length;
  return { slots, weak, focus, due, consolidated, n: recent.length };
}

export function sentenceHint(input, c) {
  const clean = (s) =>
    norm(s)
      .replace(/[.,!?;:„“”«»]/g, "")
      .split(/\s+/);
  const expected = clean(c.a),
    actual = clean(input);
  if (!input.trim()) return "Intenta reconstruir la frase a partir del modelo.";
  if (expected.slice().sort().join(" ") === actual.slice().sort().join(" "))
    return "Tienes las palabras. Revisa el orden y la posición del verbo.";
  const missing = expected.filter((x) => !actual.includes(x));
  if (c.v.prep && missing.includes(c.v.prep))
    return "Fíjate en la preposición que acompaña al verbo.";
  if (c.v.type.includes("S") && missing.includes(c.v.present.split(" ").at(-1)))
    return "Comprueba la partícula del verbo separable.";
  if (missing.some((x) => ["mich", "dich", "sich", "uns", "euch"].includes(x)))
    return "Revisa los pronombres y a quién se refiere cada uno.";
  if (
    missing.some((x) =>
      ["der", "dem", "den", "das", "die", "einer", "einem", "einen"].includes(
        x,
      ),
    )
  )
    return "Comprueba el género y el caso de los artículos.";
  return "Compara tu versión con el modelo. Puede haber varias traducciones válidas.";
}

// Count the latest attempt per card on a later local calendar date only.
// This is an observed outcome and does not change the FSRS state.
export function delayed(deck, d) {
  const bank = new Map(deck.map((c) => [c.id, c]));
  const first = new Map(),
    latest = new Map();
  for (const e of d.log) {
    if (!bank.has(e.id)) continue;
    const day = new Date(e.time).toDateString();
    if (!first.has(e.id)) first.set(e.id, day);
    else if (
      first.get(e.id) !== day &&
      (!latest.has(e.id) ||
        new Date(latest.get(e.id).time).toDateString() !== day)
    )
      latest.set(e.id, e);
  }
  const selected = [...latest.values()].filter(
    (e) => !d.level || bank.get(e.id).v.level === d.level,
  );
  const correct = selected.filter((e) => !e.error && !e.hinted);
  const skills = new Set(correct.map((e) => bank.get(e.id).m));
  const dates = new Set(selected.map((e) => new Date(e.time).toDateString()));
  const writing = correct.filter((e) => bank.get(e.id).m === 12).length;
  const ready =
    !!d.level &&
    selected.length >= 30 &&
    dates.size >= 3 &&
    correct.length >= 0.85 * selected.length &&
    skills.size >= 4 &&
    writing >= 3;
  return {
    total: selected.length,
    correct: correct.length,
    days: dates.size,
    skills: skills.size,
    writing,
    ready,
  };
}
