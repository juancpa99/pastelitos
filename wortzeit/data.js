export const initial = {
  version: 1,
  goal: 10,
  theme: "auto",
  level: "B1.2",
  courseRevision: 2,
  states: {},
  log: [],
  custom: [],
};
const db = new Promise((ok, fail) => {
  let req = indexedDB.open("wortzeit-de-es", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("progress");
  req.onsuccess = () => ok(req.result);
  req.onerror = () => fail(req.error);
});
async function run(write, value) {
  let conn = await db;
  return new Promise((ok, fail) => {
    let tx = conn.transaction("progress", write ? "readwrite" : "readonly"),
      store = tx.objectStore("progress");
    const version = store.get("epoch");
    let req;
    version.onsuccess = () => {
      if (write && version.result !== epoch) {
        tx.abort();
        return;
      }
      if (!write) epoch = version.result;
      req = write ? store.put(value, "v1") : store.get("v1");
    };
    tx.oncomplete = () => ok(req.result);
    tx.onabort = () => fail(tx.error);
  });
}
export function migrate(x) {
  if (x.courseRevision !== 2) {
    x.level = "B1.2";
    x.courseRevision = 2;
  }
  return x;
}
export const read = async () =>
  migrate((await run(false)) || structuredClone(initial));
export const save = (value) => run(true, value);
export function validate(x, allowed) {
  let str = (s) => typeof s === "string" && s.length <= 500;
  let date = (s) => Number.isFinite(+new Date(s)) && s != null;
  let num = (n) => Number.isFinite(n) && n >= 0;
  if (
    x?.version !== 1 ||
    !Number.isInteger(x.goal) ||
    x.goal < 1 ||
    x.goal > 100 ||
    !["auto", "light", "dark"].includes(x.theme) ||
    !["", "A1", "A2", "B1", "B1.2", "B2", "C1", "C2"].includes(x.level) ||
    !Array.isArray(x.custom) ||
    !x.custom.every(
      (v) =>
        /^u-[a-f0-9-]{36}$/.test(v.id) &&
        v.type === "U" &&
        str(v.de) &&
        str(v.es) &&
        v.de.trim() &&
        v.es.trim() &&
        Object.keys(v).every((k) => ["de", "es", "id", "type"].includes(k)),
    ) ||
    new Set(x.custom.map((v) => v.id)).size !== x.custom.length
  )
    throw Error();
  let ids = allowed(x.custom);
  if (
    !x.states ||
    Array.isArray(x.states) ||
    typeof x.states !== "object" ||
    !Object.entries(x.states).every(
      ([id, s]) =>
        ids.has(id) &&
        date(s.due) &&
        date(s.last_review) &&
        [0, 1, 2, 3].includes(s.state) &&
        [
          "difficulty",
          "stability",
          "reps",
          "lapses",
          "elapsed_days",
          "scheduled_days",
          "learning_steps",
        ].every((k) => num(s[k])) &&
        s.difficulty <= 10,
    ) ||
    !Array.isArray(x.log) ||
    !x.log.every(
      (e) =>
        str(e.id) &&
        str(e.error) &&
        str(e.input) &&
        str(e.answer) &&
        str(e.q) &&
        date(e.time) &&
        [1, 2, 3, 4].includes(e.grade),
    )
  )
    throw Error();
  return migrate(x);
}
// Reject a stale tab after an explicit reset, even before a storage event reaches it.
let epoch;
export async function reset() {
  const conn = await db;
  return new Promise((ok, fail) => {
    const tx = conn.transaction("progress", "readwrite");
    const store = tx.objectStore("progress");
    const token = crypto.randomUUID();
    store.clear();
    store.put(token, "epoch");
    tx.oncomplete = () => {
      epoch = token;
      ok(structuredClone(initial));
    };
    tx.onabort = () => fail(tx.error);
  });
}
