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
  if (c.lesson?.num === 18 && input.trim() === "lesen")
    return "Mayúscula del sustantivo";
  if (!x) return "Sin respuesta";
  const simple = (s) =>
    s
      .replaceAll("ä", "ae")
      .replaceAll("ö", "oe")
      .replaceAll("ü", "ue")
      .replaceAll("ß", "ss");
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
  let priority = (c) =>
    recall(states[c.id], now) - 0.03 * (errors.get(c.id) || 0);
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
    if (c.lesson)
      return (
        3.5 +
        ids.filter((id) => /^g[0-9]+$/.test(id)).indexOf(c.v.id) * 5 +
        (last.includes(c.v.id) ? 500 : 0)
      );
    return (
      (last.includes(c.v.id) ? 500 : 0) +
      i +
      ((c.m - mode + 12) % 12) * 0.6 +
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
export function interleave(list, level, limit, offset = 0, rotation = 0) {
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
    const reinforce = [2, 5, 8].includes((i + offset) % 10);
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
  );
  return [...due, ...next];
}
