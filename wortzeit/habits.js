// Day numbers use local calendar components, never elapsed 24-hour periods.
export function localDay(value = new Date()) {
  const t = new Date(value);
  return Math.floor(
    Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000,
  );
}
export function streak(log, now = new Date()) {
  const today = localDay(now),
    days = [
      ...new Set(log.map((e) => localDay(e.time)).filter((n) => n <= today)),
    ].sort((a, b) => a - b);
  let count = 0,
    best = 0,
    ice = 2,
    last = null;
  const frozen = new Set();
  function advance(n) {
    if (last === null || !count) return;
    const gap = n - last - 1;
    if (gap > ice) {
      count = 0;
      ice = 2;
      return;
    }
    for (let j = 1; j <= gap; j++) {
      frozen.add(last + j);
      ice--;
    }
  }
  for (const n of days) {
    advance(n);
    count++;
    last = n;
    best = Math.max(best, count);
  }
  if (last !== today) advance(today);
  return {
    count,
    best,
    ice,
    active: last === today,
    frozen,
    studied: new Set(days),
  };
}
