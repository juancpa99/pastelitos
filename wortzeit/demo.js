import { ids, stream } from "./demo-data.js";
import { cards, verbs } from "./content.js";
import { drills } from "./grammar.js";
import { additional } from "./pairs.js";
import { review, check } from "./memory.js";

// The demo never imports data.js. Only the current tab keeps these answers.
let demo;
export const read = async () => {
  if (demo) return demo;
  const custom = Array.from({ length: 45 }, (_, i) => {
    const day = 88 - 2 * i,
      v = verbs[(day * 7) % verbs.length];
    return {
      id: "u-00000000-0000-4000-8000-" + String(day).padStart(12, "0"),
      type: "U",
      de: v.sentence,
      es: v.tr,
    };
  });
  const bank = new Map(
    [...cards([...custom, ...verbs]), ...drills, ...additional].map((c) => [
      c.id,
      c,
    ]),
  );
  const states = {},
    log = [],
    now = new Date();
  for (let i = 0; i < stream.length; i += 3) {
    const id = ids[parseInt(stream.slice(i, i + 2), 36)],
      c = bank.get(id);
    const code = Number(stream[i + 2]),
      grade = code || 1;
    const time = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 90 + Math.floor(i / 60),
      10,
      0,
      ((i / 3) % 20) * 39,
    );
    const input =
      code === 0
        ? ""
        : grade === 1
          ? c.options?.find((x) => x !== c.a) || c.a.slice(0, -2)
          : c.a.split(" / ")[0];
    log.push({
      id,
      input,
      error: check(input, c),
      grade,
      time,
      q: c.m === 2 ? c.q + " · " + c.h : c.q,
      answer: c.a,
    });
    states[id] = review(states[id], grade, time);
  }
  demo = {
    version: 1,
    courseRevision: 2,
    theme: "auto",
    goal: 20,
    level: "B1.2",
    custom,
    states,
    log,
  };
  return demo;
};
export const save = async (value) => {
  demo = value;
};
