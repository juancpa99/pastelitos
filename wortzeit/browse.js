export const clean = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ß", "ss")
    .trim();
export function pageOf(rows, index, size = 5) {
  const count = Math.ceil(rows.length / size);
  const page = Math.max(0, Math.min(index, count - 1));
  return { page, count, items: rows.slice(page * size, (page + 1) * size) };
}
export function mistakes(log, deck) {
  const cards = new Map(deck.map((c) => [c.id, c]));
  const grouped = new Map();
  for (const entry of log) {
    if (!grouped.has(entry.id)) {
      if (!entry.error) continue;
      grouped.set(entry.id, {
        id: entry.id,
        card: cards.get(entry.id),
        events: [],
      });
    }
    const group = grouped.get(entry.id);
    group.pending = Boolean(entry.error);
    if (entry.error) group.events.push(entry);
  }
  for (const g of grouped.values()) {
    g.events.reverse();
    g.last = g.events[0];
    g.search = clean(
      [
        g.card?.v.de,
        g.last.q,
        g.last.answer,
        ...g.events.map((e) => e.input),
      ].join(" "),
    );
  }
  return [...grouped.values()].sort(
    (a, b) => +new Date(b.last.time) - new Date(a.last.time),
  );
}
