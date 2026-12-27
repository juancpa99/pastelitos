// Build the public demo from synthetic attempts only. Does not read browser storage.
import { simulate } from "./simulate.mjs";
const data = simulate();
const ids = [...new Set(data.log.map((e) => e.id))];
console.log("export const ids=" + JSON.stringify(ids) + ";");
console.log(
  "export const stream=" +
    JSON.stringify(
      data.log
        .map(
          (e) =>
            ids.indexOf(e.id).toString(36).padStart(2, "0") +
            (e.input === "" ? "0" : e.grade),
        )
        .join(""),
    ) +
    ";",
);
