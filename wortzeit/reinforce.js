import { localDay } from "./habits.js";
// Only first attempts on different dates are evidence of independent recall.
export function patterns(log) {
  const map = new Map();
  for (const e of log) {
    const day = localDay(e.time);
    let stats = map.get(e.id);
    if (!stats) {
      stats = { failed: 0, correct: 0, last: null };
      map.set(e.id, stats);
    }
    if (day === stats.last) continue;
    stats.last = day;
    if (e.error) {
      stats.failed++;
      stats.correct = 0;
    } else if (!e.hinted) {
      stats.correct++;
      if (stats.correct >= 2) stats.failed = 0;
    }
  }
  return map;
}
export function followUps(bank, d, now = new Date()) {
  const stats = patterns(d.log),
    today = localDay(now);
  const byId = new Map(bank.map((c) => [c.id, c]));
  const groups = new Map();
  for (const c of bank) {
    if (!groups.has(c.v.id)) groups.set(c.v.id, []);
    groups.get(c.v.id).push(c);
  }
  const hard = [],
    stretch = [],
    used = new Set();
  for (const [id, p] of [...stats].sort(
    (a, b) => b[1].failed - a[1].failed || b[1].last - a[1].last,
  )) {
    const c = byId.get(id);
    if (!c || used.has(c.v.id) || p.last >= today) continue;
    const recurring = p.failed >= 2;
    if (!recurring && (p.correct < 2 || d.states[id]?.state !== 2)) continue;
    const order = recurring ? [13, 6, 3, 10, 1, 12] : [12, 3, 1];
    if (!recurring && [1, 3, 12].includes(c.m)) order.splice(1);
    const candidates = groups.get(c.v.id);
    for (const mode of order) {
      if (mode === c.m) continue;
      const task = candidates.find(
        (x) =>
          x.m === mode &&
          !d.states[x.id] &&
          x.v.level === c.v.level &&
          (!c.lesson ||
            x.lesson === c.lesson ||
            (x.lesson?.id === c.lesson.id && c.lesson.id)),
      );
      if (!task) continue;
      (recurring ? hard : stretch).push(task);
      used.add(c.v.id);
      break;
    }
  }
  return { hard, stretch };
}
export function adapt(next, due, bank, d, now) {
  if (!d.log.length || !next.length) return next;
  const { hard, stretch } = followUps(bank, d, now);
  const seen = new Set([...next, ...due].map((c) => c.v.id)),
    reserved = new Set();
  for (const [tasks, label] of [
    [hard, "Refuerzo"],
    [stretch, "Un paso más"],
  ]) {
    for (const c of tasks) {
      if (seen.has(c.v.id)) continue;
      const i = next.findLastIndex(
        (x, i) =>
          !reserved.has(i) &&
          x.v.level === c.v.level &&
          ![10, 12, 13].includes(x.m),
      );
      if (i < 0) continue;
      next[i] = { ...c, reason: label };
      reserved.add(i);
      seen.add(c.v.id);
      break;
    }
  }
  return next;
}
