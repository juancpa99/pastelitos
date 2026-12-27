// Run offline with Node. Redirect stdout to a temporary JSON outside the site.
import { cards, verbs } from "./content.js";
import { drills } from "./grammar.js";
import { additional } from "./pairs.js";
import { dailyPlan, review, check } from "./memory.js";
export function simulate() {
  let seed = 389;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const d = {
    version: 1,
    courseRevision: 2,
    theme: "auto",
    goal: 20,
    level: "B1.2",
    custom: [],
    states: {},
    log: [],
  };
  let bank;
  for (let day = 0; day < 90; day++) {
    const start = new Date(2026, 8, 28 + day, 10);
    if (day % 2 === 0) {
      const v = verbs[(day * 7) % verbs.length];
      d.custom.unshift({
        id: "u-00000000-0000-4000-8000-" + String(day).padStart(12, "0"),
        type: "U",
        de: v.sentence,
        es: v.tr,
      });
      bank = [...cards([...d.custom, ...verbs]), ...drills, ...additional];
    }
    const queue = dailyPlan(bank, d, d.goal, start);
    for (const [i, c] of queue.entries()) {
      const time = new Date(+start + i * 39000);
      const failed =
        random() <
        (d.states[c.id]?.reps > 2 ? 0.16 : 0.26) +
          ([2, 10, 12].includes(c.m) ? 0.1 : 0);
      const input = failed
        ? random() < 0.33
          ? ""
          : c.options?.find((x) => x !== c.a) || c.a.slice(0, -2)
        : c.a.split(" / ")[0];
      const error = check(input, c),
        grade = error ? 1 : random() < 0.25 ? 2 : random() < 0.8 ? 3 : 4;
      d.log.push({
        id: c.id,
        input,
        error,
        grade,
        time,
        q: c.m === 2 ? c.q + " · " + c.h : c.q,
        answer: c.a,
      });
      d.states[c.id] = review(d.states[c.id], grade, time);
    }
  }
  return d;
}
if (process.argv[1]?.endsWith("simulate.mjs"))
  console.log(JSON.stringify(simulate()));
