import test from "node:test";
import assert from "node:assert/strict";
import { day, valid, dispatch } from "./policy.js";
test("Un aviso por fecha de Madrid, salvo actividad o baja", async () => {
  const today = day(new Date("2026-03-29T22:30:00Z"));
  assert.equal(today, "2026-03-30");
  let r = {},
    sent = 0,
    removed = 0;
  const run = () =>
    dispatch(
      r,
      today,
      (x) => (r = x),
      () => sent++,
      () => removed++,
    );
  await run();
  await run();
  assert.equal(sent, 1);
  r = { done: today };
  await run();
  assert.equal(sent, 1);
  await dispatch(
    {},
    today,
    () => {},
    () => {
      throw { statusCode: 410 };
    },
    () => removed++,
  );
  assert.equal(removed, 1);
});
test("Solo servicios push conocidos", () => {
  const check = (endpoint) =>
    valid({ endpoint, keys: { auth: "x".repeat(22), p256dh: "x".repeat(87) } });
  assert(check("https://web.push.apple.com/ABCDEF"));
  assert(!check("https://web.push.apple.com.example.org/ABCDEF"));
  assert(!check("https://example.org/ABCDEF"));
});
